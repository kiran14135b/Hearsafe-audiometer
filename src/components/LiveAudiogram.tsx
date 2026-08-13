import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine
} from 'recharts';

interface AudiogramProps {
    leftEarData: Record<number, number | null>;
    rightEarData: Record<number, number | null>;
}

const FREQUENCIES = [250, 500, 1000, 2000, 4000, 8000];

export function LiveAudiogram({ leftEarData, rightEarData }: AudiogramProps) {
    // Format data for Recharts
    const data = FREQUENCIES.map(freq => ({
        frequency: freq,
        Left: leftEarData[freq] ?? null,
        Right: rightEarData[freq] ?? null,
    }));

    return (
        <div className="w-full h-80 bg-white p-4 rounded-xl border border-gray-100 flex flex-col">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 text-center tracking-wider">LIVE AUDIOGRAM</h3>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis
                            dataKey="frequency"
                            type="category"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6b7280', fontSize: 12 }}
                            padding={{ left: 30, right: 30 }}
                        />
                        <YAxis
                            type="number"
                            domain={[-10, 120]}
                            ticks={[-10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]}
                            reversed={true} // High dB is worse, so it goes down physically on the chart
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6b7280', fontSize: 12 }}
                            unit="dB"
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelFormatter={(label) => `${label} Hz`}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        {/* Normal hearing threshold reference line */}
                        <ReferenceLine y={25} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.5} label={{ position: 'insideTopLeft', value: 'Normal Threshold', fill: '#22c55e', fontSize: 11 }} />

                        <Line
                            type="linear"
                            dataKey="Left"
                            stroke="#3b82f6" // Primary Blue for Left Ear
                            strokeWidth={3}
                            dot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                            activeDot={{ r: 7 }}
                            connectNulls
                            name="Left Ear ✕"
                        />
                        <Line
                            type="linear"
                            dataKey="Right"
                            stroke="#ef4444" // Danger Red for Right Ear
                            strokeWidth={3}
                            dot={{ r: 5, fill: '#fff', strokeWidth: 3, stroke: '#ef4444' }} // Hollow red circle for right ear
                            activeDot={{ r: 7 }}
                            connectNulls
                            name="Right Ear ○"
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
