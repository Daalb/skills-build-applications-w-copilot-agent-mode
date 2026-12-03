import { getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const { data, error, loading } = useApiData<LeaderboardResponse>('/api/leaderboard', getJson<LeaderboardResponse>);

  return (
    <section aria-labelledby="leaderboard-heading">
      <h2 id="leaderboard-heading">Leaderboard</h2>
      <p>Compare team point totals.</p>
      {loading && <p role="status">Loading leaderboard…</p>}
      {error && <p role="alert">Unable to load leaderboard: {error}</p>}
      {data && data.leaderboard.length === 0 && <p>No leaderboard scores yet.</p>}
      {data && data.leaderboard.length > 0 && (
        <ol className="list-group list-group-numbered">
          {data.leaderboard.map((entry) => (
            <li className="list-group-item d-flex justify-content-between" key={entry.rank}>
              <span>{entry.teamName}</span>
              <strong>{entry.totalPoints} points</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
