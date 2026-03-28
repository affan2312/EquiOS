import { render, screen } from '@testing-library/react';
import App from './App';

test('renders session pass heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /session pass/i })).toBeInTheDocument();
});
