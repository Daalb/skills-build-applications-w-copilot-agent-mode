import { Activity, Team, User, Workout } from '../models/index.js';

type ServiceError = Error & { status: number };

function serviceError(message: string, status: number): ServiceError {
  return Object.assign(new Error(message), { status });
}

function inputObject(input: unknown): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw serviceError('Request body must be an object', 400);
  }
  return input as Record<string, unknown>;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw serviceError(`${field} is required`, 400);
  }
  return value.trim();
}

function requiredObjectId(value: unknown, field: string): string {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) {
    throw serviceError(`${field} must be a valid ID`, 400);
  }
  return value;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const body = inputObject(input);
  const userId = requiredObjectId(body.userId, 'userId');
  const teamId = requiredObjectId(body.teamId, 'teamId');
  const type = requiredString(body.type, 'type');
  const minutes = body.minutes;
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw serviceError('minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user) throw serviceError('User not found', 404);
  if (!team) throw serviceError('Team not found', 404);

  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const body = inputObject(input);
  const name = requiredString(body.name, 'name');
  const mascot = requiredString(body.mascot, 'mascot');
  const membersInput = body.members ?? [];
  if (!Array.isArray(membersInput)) throw serviceError('members must be an array', 400);

  const memberIds = [...new Set(membersInput.map((member) => requiredObjectId(member, 'member ID')))];
  const members = memberIds.length
    ? await User.find({ _id: { $in: memberIds } }).select('_id').lean()
    : [];
  if (members.length !== memberIds.length) throw serviceError('One or more team members were not found', 404);

  const team = await Team.create({ name, mascot, members: memberIds });
  if (memberIds.length > 0) {
    await Team.updateMany(
      { _id: { $ne: team._id }, members: { $in: memberIds } },
      { $pull: { members: { $in: memberIds } } },
    );
    await User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } });
  }
  return team;
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: string; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(totals.map(({ _id, totalPoints }) => [String(_id), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(String(team._id)) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw serviceError('User not found', 404);

  const [recentActivities, workouts] = await Promise.all([
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(1).lean(),
    Workout.find().lean(),
  ]);
  const normalize = (value: string) => value.trim().toLowerCase();
  const goalMatch = workouts.filter((workout) => normalize(workout.focus) === normalize(user.fitnessGoal));
  const recentType = recentActivities[0]?.type;
  const activityMatch = recentType
    ? workouts.filter((workout) => normalize(workout.focus) === normalize(recentType))
    : [];
  const recommendations = goalMatch.length > 0 ? goalMatch : activityMatch;

  return recommendations.map((workout) => ({
    ...workout,
    reason: goalMatch.length > 0
      ? `Recommended because it supports your ${user.fitnessGoal} goal.`
      : `Recommended based on your recent ${recentType} activity.`,
  }));
}

export { User };
