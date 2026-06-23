import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush })
}));

const TestComponent = () => {
  const { user, login, logout } = useAuth();
  
  return (
    <div>
      <div data-testid="user">{user ? user.name : 'No User'}</div>
      <button onClick={() => login({ _id: '1', name: 'Test', email: 'test@test.com', token: 'token' })}>Login</button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockClear();
  });

  it('should initialize with no user', () => {
    render(<AuthProvider><TestComponent /></AuthProvider>);
    expect(screen.getByTestId('user')).toHaveTextContent('No User');
  });

  it('should initialize user from localStorage', () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Saved User' }));
    render(<AuthProvider><TestComponent /></AuthProvider>);
    expect(screen.getByTestId('user')).toHaveTextContent('Saved User');
  });

  it('should set user, save to localStorage and navigate on login', () => {
    render(<AuthProvider><TestComponent /></AuthProvider>);
    
    act(() => {
      screen.getByText('Login').click();
    });

    expect(screen.getByTestId('user')).toHaveTextContent('Test');
    expect(localStorage.getItem('user')).toContain('Test');
    expect(mockPush).toHaveBeenCalledWith('/dashboard');
  });

  it('should clear user, localStorage and navigate on logout', () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Saved User' }));
    render(<AuthProvider><TestComponent /></AuthProvider>);
    
    act(() => {
      screen.getByText('Logout').click();
    });

    expect(screen.getByTestId('user')).toHaveTextContent('No User');
    expect(localStorage.getItem('user')).toBeNull();
    expect(mockPush).toHaveBeenCalledWith('/login');
  });
});
