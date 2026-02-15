// src/components/TaskCard.tsx
import { Task, Label, Priority } from '../types';
import { useKanban } from '../context/KanbanContext';

const priorityColors: Record<Priority, string> = {
    Low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    High: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

export const TaskCard = ({ task }: { task: Task }) => {
    const { state, deleteTask } = useKanban();

    // پیدا کردن اطلاعات کامل برچسب‌ها از روی ID
    const taskLabels = state.labels.filter((l: Label) => task.labelIds.includes(l.id));

    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 mb-3 group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
                <span className={`text-xs font-semibold px-2 py-1 rounded ${priorityColors[task.priority]}`}>
                    {task.priority}
                </span>
                <button
                    onClick={() => deleteTask(task.id)} // در مرحله بعد این را به مودال تایید وصل می‌کنیم
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    ✕
                </button>
            </div>

            <h3 className="font-bold text-gray-900 dark:text-white mb-1">{task.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{task.description}</p>

            <div className="mt-3 flex flex-wrap gap-1">
                {taskLabels.map(label => (
                    <span
                        key={label.id}
                        className="text-[10px] px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: label.color }}
                    >
                        {label.text}
                    </span>
                ))}
            </div>
        </div>
    );
};