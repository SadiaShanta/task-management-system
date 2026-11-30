
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

function TaskCharts({ weeklyData, monthlyData }) {
  return (
    <div className="space-y-6">
      <h2 className="mb-5 mt-3 text-xl font-semibold text-slate-800">Weekly Task Completion</h2>

      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="completed"
              stroke="#2563eb"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <h2 className="mb-5 mt-3 text-xl font-semibold text-slate-800">Monthly Task Completion</h2>

      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="date"
              interval={4}
              tickFormatter={(date) => date.slice(5)}
            />

            <YAxis allowDecimals={false} />

            <Tooltip />

            <Bar
              dataKey="completed"
              fill="#16a34a"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default TaskCharts;
