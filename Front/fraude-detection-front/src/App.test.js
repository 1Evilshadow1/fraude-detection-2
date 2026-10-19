import { render, screen } from '@testing-library/react';
import App from './App';

// Test de fumée : l'application démarre et un visiteur non connecté arrive sur la page de connexion.

beforeEach(() => {
  localStorage.clear();
});

test("une route inconnue redirige vers la page de connexion", async () => {
  window.history.pushState({}, '', '/route-inconnue');
  render(<App />);

  expect(await screen.findByText('ExamGuard AI')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});

test('la page de connexion affiche les champs email et mot de passe', async () => {
  window.history.pushState({}, '', '/login');
  render(<App />);

  expect(await screen.findByPlaceholderText('••••••••')).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/@/)).toBeInTheDocument();
});
