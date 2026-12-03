import { getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';

type Team = {
  _id?: string;
  name: string;
  mascot: string;
  members: string[];
};

type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const { data, error, loading } = useApiData<TeamsResponse>('/api/teams', getJson<TeamsResponse>);

  return (
    <section aria-labelledby="teams-heading">
      <h2 id="teams-heading">Teams</h2>
      <p>Manage teams and members.</p>
      {loading && <p role="status">Loading teams…</p>}
      {error && <p role="alert">Unable to load teams: {error}</p>}
      {data && data.teams.length === 0 && <p>No teams yet.</p>}
      {data && data.teams.length > 0 && (
        <ul className="list-group">
          {data.teams.map((team) => (
            <li className="list-group-item" key={team._id ?? team.name}>
              <strong>{team.name}</strong>
              <span> — Mascot: {team.mascot}; {team.members.length} members</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
