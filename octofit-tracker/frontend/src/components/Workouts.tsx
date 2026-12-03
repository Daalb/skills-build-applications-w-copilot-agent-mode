import { FormEvent, useState } from 'react';
import { getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';

type WorkoutSuggestion = {
  title: string;
  focus: string;
  minutes: number;
  difficulty: string;
  reason: string;
};

type SuggestionsResponse = { suggestions: WorkoutSuggestion[] };

export default function Workouts() {
  const [draftEmail, setDraftEmail] = useState('mona@example.com');
  const [email, setEmail] = useState('mona@example.com');
  const { data, error, loading } = useApiData<SuggestionsResponse>(
    `/api/workouts/suggestions/${encodeURIComponent(email)}`,
    getJson<SuggestionsResponse>,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmail(draftEmail.trim());
  }

  return (
    <section aria-labelledby="workouts-heading">
      <h2 id="workouts-heading">Workout suggestions</h2>
      <p>Recommended workouts based on your fitness goal and recent activity.</p>
      <form className="mb-3" onSubmit={handleSubmit}>
        <label className="form-label" htmlFor="workout-user-email">User email</label>
        <div className="input-group">
          <input
            className="form-control"
            id="workout-user-email"
            type="email"
            required
            value={draftEmail}
            onChange={(event) => setDraftEmail(event.target.value)}
          />
          <button className="btn btn-primary" type="submit">Get suggestions</button>
        </div>
      </form>
      {loading && <p role="status">Loading workout suggestions…</p>}
      {error && <p role="alert">Unable to load workout suggestions: {error}</p>}
      {data && data.suggestions.length === 0 && <p>No workout suggestions available.</p>}
      {data && data.suggestions.length > 0 && (
        <ul className="list-group">
          {data.suggestions.map((suggestion, index) => (
            <li className="list-group-item" key={`${suggestion.title}-${index}`}>
              <h3 className="h5">{suggestion.title}</h3>
              <p>{suggestion.focus} · {suggestion.minutes} minutes · {suggestion.difficulty}</p>
              <p className="mb-0">{suggestion.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
