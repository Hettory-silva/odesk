import { render, screen } from '@testing-library/react';
import { App } from './App';

test('renderiza a marca O-Desk e o título principal na inicialização', () => {
  render(<App />);
  expect(screen.getAllByText(/O-Desk/i).length).toBeGreaterThan(0);
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
});
