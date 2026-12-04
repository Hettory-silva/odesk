import { render, screen } from '@testing-library/react';
import { App } from './App';

test('renderiza a marca O-Desk na inicialização', () => {
  render(<App />);
  expect(screen.getByText(/O-Desk/i)).toBeInTheDocument();
});
