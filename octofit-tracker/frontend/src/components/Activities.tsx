import { getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt?: string;
};

type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  const { data, error, loading } = useApiData<ActivitiesResponse>('/api/activities', getJson<ActivitiesResponse>);

  return (
    <section aria-labelledby="activities-heading">
      <h2 id="activities-heading">Activities</h2>
      <p>Track student activity minutes and points.</p>
      {loading && <p role="status">Loading activities…</p>}
      {error && <p role="alert">Unable to load activities: {error}</p>}
      {data && data.activities.length === 0 && <p>No activities yet.</p>}
      {data && data.activities.length > 0 && (
        <ul className="list-group">
          {data.activities.map((activity, index) => (
            <li className="list-group-item" key={activity._id ?? `${activity.type}-${activity.occurredAt ?? index}`}>
              <strong>{activity.type}</strong>
              <span> — {activity.minutes} minutes, {activity.points} points</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
