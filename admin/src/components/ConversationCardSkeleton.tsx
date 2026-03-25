export default function ConversationCardSkeleton() {
  return (
    <div className="bg-white border border-(--primary)/10 shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse shrink-0" />
          <div className="flex flex-col gap-2">
            <div className="w-36 h-3.5 rounded-full bg-slate-200 animate-pulse" />
            <div className="w-56 h-2.5 rounded-full bg-slate-100 animate-pulse" />
          </div>
        </div>
        <div className="w-4 h-4 rounded-full bg-slate-200 animate-pulse" />
      </div>
    </div>
  );
}
