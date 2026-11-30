// function StatCard({ title, value, icon, color }) {

// function StatCard({ title, value, color }) {
//   return (
//     <div
//       style={{
//         padding: "20px",
//         border: "1px solid #ddd",
//         borderRadius: "10px",
//       }}
//     >
//       <h3>{title}</h3>

//       <h2 style={{ color: color || "black" }}>
//         {value ?? 0}
//       </h2>
//     </div>
//   );
// }

// export default StatCard;


import { ArrowUpRight } from "lucide-react";

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        {Icon && (
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Icon size={21} />
          </div>
        )}
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-800">
        {value ?? 0}
      </h2>

      {description && (
        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          <ArrowUpRight size={14} />
          {description}
        </p>
      )}
    </div>
  );
}

export default StatCard;

