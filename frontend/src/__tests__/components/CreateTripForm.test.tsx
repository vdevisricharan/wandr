import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CreateTripForm from '../../components/CreateTripForm';
import api from '../../utils/api';

jest.mock('../../utils/api');

describe('CreateTripForm Component', () => {
  const mockOnTripCreated = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form fields', () => {
    render(<CreateTripForm onTripCreated={mockOnTripCreated} />);
    
    expect(screen.getByPlaceholderText('e.g., Tokyo, Japan')).toBeInTheDocument();
    expect(screen.getByText('Duration (Days)')).toBeInTheDocument();
    expect(screen.getByText('Budget Tier')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., Food, Hiking, Museums')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Generate Trip Itinerary' })).toBeInTheDocument();
  });

  it('allows adding and removing interests', () => {
    render(<CreateTripForm onTripCreated={mockOnTripCreated} />);
    
    const interestInput = screen.getByPlaceholderText('e.g., Food, Hiking, Museums');
    const addButton = screen.getByRole('button', { name: 'Add' });
    
    fireEvent.change(interestInput, { target: { value: 'Museums' } });
    fireEvent.click(addButton);
    
    expect(screen.getByText('Museums')).toBeInTheDocument();
    
    const removeButton = screen.getByText('×');
    fireEvent.click(removeButton);
    
    expect(screen.queryByText('Museums')).not.toBeInTheDocument();
  });

  it('submits form and calls API', async () => {
    const mockTrip = { _id: '123', destination: 'Tokyo' };
    (api.post as jest.Mock).mockResolvedValue({ data: mockTrip });

    render(<CreateTripForm onTripCreated={mockOnTripCreated} />);
    
    fireEvent.change(screen.getByPlaceholderText('e.g., Tokyo, Japan'), { target: { value: 'Tokyo' } });
    
    fireEvent.submit(screen.getByRole('button', { name: 'Generate Trip Itinerary' }).closest('form') as HTMLFormElement);
    
    expect(screen.getByText(/AI is generating your itinerary/i)).toBeInTheDocument();
    
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/trips', {
        destination: 'Tokyo',
        durationDays: 3,
        budgetTier: 'Medium',
        interests: []
      });
      expect(mockOnTripCreated).toHaveBeenCalledWith(mockTrip);
    });
  });

  it('shows error message on API failure', async () => {
    (api.post as jest.Mock).mockRejectedValue({
      response: { data: { message: 'Failed to generate' } }
    });

    render(<CreateTripForm onTripCreated={mockOnTripCreated} />);
    
    fireEvent.change(screen.getByPlaceholderText('e.g., Tokyo, Japan'), { target: { value: 'Tokyo' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Generate Trip Itinerary' }).closest('form') as HTMLFormElement);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to generate')).toBeInTheDocument();
    });
  });
});
