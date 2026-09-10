import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

describe('AI Resume Generator Guided Wizard', () => {
  it('enforces mandatory steps without skip button and allows skipping optional steps to generate resume', async () => {
    render(<App />);

    // Step 1 (Personal Details) is mandatory: NO Skip button
    expect(screen.getByText('Mandatory')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Skip this step/i })).not.toBeInTheDocument();

    // Attempting Next with empty fields shows validation error
    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
    expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();

    // Fill Personal Details
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Riya Sharma' } });
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'riya@example.com' } });
    fireEvent.change(screen.getByLabelText('Phone Number'), { target: { value: '+91-9811122233' } });
    fireEvent.change(screen.getByLabelText('City / Location'), { target: { value: 'Pune, India' } });
    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

    // Step 2 (Target Role & Summary) is mandatory: NO Skip button
    expect(screen.queryByRole('button', { name: /Skip this step/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Target Job Role'), { target: { value: 'Java Backend Engineer' } });
    fireEvent.change(screen.getByLabelText('Career Summary'), {
      target: { value: 'Built Spring Boot REST APIs and SQL schemas with strong unit tests.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

    // Step 3 (Education) is mandatory: NO Skip button
    expect(screen.queryByRole('button', { name: /Skip this step/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Institution 1'), { target: { value: 'COEP Pune' } });
    fireEvent.change(screen.getByLabelText('Degree 1'), { target: { value: 'B.Tech CSE' } });
    fireEvent.change(screen.getByLabelText('Duration 1'), { target: { value: '2020 - 2024' } });
    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

    // Step 4 (Core Skills) is mandatory: NO Skip button
    expect(screen.queryByRole('button', { name: /Skip this step/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Add Skills'), { target: { value: 'Java, Spring Boot, SQL' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

    // Steps 5-8 (Experience, Projects, Certifications, Links) ARE optional -> Skip button present!
    for (let i = 0; i < 4; i++) {
      const skipBtn = screen.getByRole('button', { name: /Skip this step/i });
      expect(skipBtn).toBeInTheDocument();
      fireEvent.click(skipBtn);
    }

    await waitFor(() => {
      expect(screen.getByText('Riya Sharma')).toBeInTheDocument();
      expect(screen.getByText('Java Backend Engineer')).toBeInTheDocument();
      expect(screen.getByText(/ATS Completeness: 60%/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Print \/ Save PDF/i })).toBeInTheDocument();
    });
  });
});
