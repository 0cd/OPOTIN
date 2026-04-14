const STAFF_MINUTES_PER_CONVERSATION = 20;
const STUDENT_DAYS_PER_CONVERSATION = 2;

type TimeSavedHighlightProps = {
  totalConversations: number;
};

function formatStaffTime(totalConversations: number): string {
  const totalMinutes = totalConversations * STAFF_MINUTES_PER_CONVERSATION;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes} minutes`;
  if (minutes === 0) return `${hours} hours`;
  return `${hours} hours ${minutes} minutes`;
}

function formatStudentTime(totalConversations: number): string {
  const totalDays = totalConversations * STUDENT_DAYS_PER_CONVERSATION;
  return `${totalDays.toLocaleString()} days`;
}

export default function TimeSavedHighlight({
  totalConversations,
}: TimeSavedHighlightProps) {
  const stats = [
    {
      audience: "Staff",
      value: formatStaffTime(totalConversations),
      detail: `${totalConversations.toLocaleString()} conversations, ${STAFF_MINUTES_PER_CONVERSATION} minutes each`,
    },
    {
      audience: "Students",
      value: formatStudentTime(totalConversations),
      detail: `${totalConversations.toLocaleString()} conversations, ${STUDENT_DAYS_PER_CONVERSATION} days each`,
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-none bg-(--primary) px-6 py-8 shadow-xl sm:px-10 sm:py-10">
      {/* Decorative background rings */}
      <span className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-white/5" />
      <span className="pointer-events-none absolute -bottom-10 -left-10 size-48 rounded-full bg-white/5" />

      <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
        Estimated time saved
      </p>
      <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
        Opotin chatbot has saved your unviersity
      </h2>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stats.map((stat) => (
          <div
            key={stat.audience}
            className="flex flex-col gap-1 border border-white/20 bg-white/10 px-6 py-5 backdrop-blur-sm"
          >
            <p className="text-sm font-semibold text-white/70">
              {stat.audience}
            </p>
            <p className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-white/50">{stat.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
