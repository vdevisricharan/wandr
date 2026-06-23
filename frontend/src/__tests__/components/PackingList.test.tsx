import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PackingList from '../../components/PackingList';
import { PackingItem } from '../../types';

describe('PackingList Component', () => {
  const mockItems: PackingItem[] = [
    { item: 'Passport', category: 'Documents', isPacked: false },
    { item: 'T-shirt', category: 'Clothing', isPacked: true },
    { item: 'Camera', category: 'Gear', isPacked: false },
    { item: 'Toothbrush', category: 'Other', isPacked: false },
  ];

  const mockOnToggleItem = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all items grouped by category', () => {
    render(<PackingList items={mockItems} onToggleItem={mockOnToggleItem} />);
    
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Passport')).toBeInTheDocument();
    
    expect(screen.getByText('Clothing')).toBeInTheDocument();
    expect(screen.getByText('T-shirt')).toBeInTheDocument();
    
    expect(screen.getByText('Gear')).toBeInTheDocument();
    expect(screen.getByText('Camera')).toBeInTheDocument();
    
    expect(screen.getByText('Other')).toBeInTheDocument();
    expect(screen.getByText('Toothbrush')).toBeInTheDocument();
  });

  it('applies line-through class to packed items', () => {
    render(<PackingList items={mockItems} onToggleItem={mockOnToggleItem} />);
    
    const tShirt = screen.getByText('T-shirt');
    expect(tShirt).toHaveClass('line-through');
    
    const passport = screen.getByText('Passport');
    expect(passport).not.toHaveClass('line-through');
  });

  it('calls onToggleItem with the correct index when an item is clicked', () => {
    render(<PackingList items={mockItems} onToggleItem={mockOnToggleItem} />);
    
    // T-shirt is the second item (index 1 in original array)
    fireEvent.click(screen.getByText('T-shirt'));
    
    expect(mockOnToggleItem).toHaveBeenCalledWith(1);
    
    // Camera is the third item (index 2)
    fireEvent.click(screen.getByText('Camera'));
    expect(mockOnToggleItem).toHaveBeenCalledWith(2);
  });
});
