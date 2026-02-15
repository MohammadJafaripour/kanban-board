// src/components/Column.tsx
import { Column as ColumnType, Task } from '../types';
import { TaskCard } from './TaskCard';

interface Props {
    column: ColumnType;
    tasks: Task[];
}

export const Column = ({ column, tasks }: Props) => {
    return (
        <div className="flex flex-col w-full min-w-[300px] bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 min-h-[500px]">
            <div className="flex justify-between items-center mb-4 px-1">
                <h2 className="font-bold text-lg text-gray-700 dark:text-gray-200">{column.title}</h2>
                <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-bold px-2.5 py-1 rounded-full">
                    {tasks.length}
                </span>
            </div>

            <div className="flex-1 overflow-y-auto">
                {tasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                ))}
            </div>

            <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                + Add Task
            </button>
        </div>
    );
};