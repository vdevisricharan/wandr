import React from 'react';
import { render, screen } from '@testing-library/react';
import ItineraryBoard from '../../components/ItineraryBoard';
import { Trip } from '../../types';

jest.mock('../../utils/api');

describe('ItineraryBoard Component', () => {
  const mockTrip: Trip = {
    _id: '123',
    userId: 'user1',
    destination: 'Paris',
    durationDays: 2,
    budgetTier: 'High',
    interests: ['Art'],
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
    itinerary: [
      {
        dayNumber: 1,
        activities: [
          { title: 'Louvre', description: 'Museum visit', estimatedCostUSD: 20, timeOfDay: 'Morning' }
        ]
      }
    ],
    hotels: [
      { name: 'Ritz', tier: 'High', estimatedCostNightUSD: 500 }
    ],
    estimatedBudget: {
      transport: 100,
      accommodation: 500,
      food: 200,
      activities: 100,
      total: 900
    },
    packingList: []
  };

  const mockOnTripUpdate = jest.fn();

  it('renders trip header info', () => {
    render(<ItineraryBoard trip={mockTrip} onTripUpdate={mockOnTripUpdate} />);
    
    expect(screen.getByText('Trip to Paris')).toBeInTheDocument();
    expect(screen.getByText('2 Days')).toBeInTheDocument();
    expect(screen.getByText('High Budget')).toBeInTheDocument();
    expect(screen.getByText('Art')).toBeInTheDocument();
  });

  it('renders itinerary days and activities', () => {
    render(<ItineraryBoard trip={mockTrip} onTripUpdate={mockOnTripUpdate} />);
    
    expect(screen.getByText('Day 1')).toBeInTheDocument();
    expect(screen.getByText('Louvre')).toBeInTheDocument();
    expect(screen.getByText('Museum visit')).toBeInTheDocument();
    expect(screen.getByText('~$20')).toBeInTheDocument();
    expect(screen.getByText('Morning')).toBeInTheDocument();
  });

  it('renders budget summary', () => {
    render(<ItineraryBoard trip={mockTrip} onTripUpdate={mockOnTripUpdate} />);
    
    expect(screen.getByText('Estimated Budget')).toBeInTheDocument();
    expect(screen.getAllByText('$100').length).toBeGreaterThan(0); // Transport & Activities
    expect(screen.getByText('$500')).toBeInTheDocument(); // Accommodation
    expect(screen.getByText('$900')).toBeInTheDocument(); // Total
  });

  it('renders hotels if available', () => {
    render(<ItineraryBoard trip={mockTrip} onTripUpdate={mockOnTripUpdate} />);
    
    expect(screen.getByText('Recommended Hotels')).toBeInTheDocument();
    expect(screen.getByText('Ritz')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('~$500/night')).toBeInTheDocument();
  });
});
