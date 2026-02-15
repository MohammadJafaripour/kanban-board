// src/context/KanbanContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { KanbanState, Task, Column, Label, Priority } from '../types';

interface KanbanContextType {
    state: KanbanState;
    addTask: (title: string, description: string, priority: Priority, labelIds: string[]) => void;
    deleteTask: (taskId: string) => void;
    moveTask: (taskId: string, targetColumnId: string) => void;
    toggleDarkMode: () => void;
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

const INITIAL_STATE: KanbanState = {
    columns: [
        { id: 'col-1', title: 'To-Do' },
        { id: 'col-2', title: 'Doing' },
        { id: 'col-3', title: 'Done' }
    ],
    tasks: [],
    labels: [
        { id: 'l1', text: 'Bug', color: '#ef4444' },
        { id: 'l2', text: 'Feature', color: '#3b82f6' }
    ],
    isDarkMode: false
};

export const KanbanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<KanbanState>(() => {
        // Load data from LocalStorage on first run [cite: 125]
        const savedData = localStorage.getItem('kanban-board-data');
        return savedData ? JSON.parse(savedData) : INITIAL_STATE;[cite: 123]
    });

    // Auto-save to LocalStorage whenever state changes 
    useEffect(() => {
        localStorage.setItem('kanban-board-data', JSON.stringify(state));
    }, [state]);

    const addTask = (title: string, description: string, priority: Priority, labelIds: string[]) => {
        const newTask: Task = {
            id: crypto.randomUUID(),
            title,
            description,
            priority,
            labelIds,
            columnId: 'col-1', // Default to first column [cite: 87]
            createdAt: Date.now()
        };
        setState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    };

    const deleteTask = (taskId: string) => {
        setState(prev => ({
            ...prev,
            tasks: prev.tasks.filter(t => t.id !== taskId)
        }));[cite: 96]
    };

    const moveTask = (taskId: string, targetColumnId: string) => {
        setState(prev => ({
            ...prev,
            tasks: prev.tasks.map(t => t.id === taskId ? { ...t, columnId: targetColumnId } : t)
        }));[cite: 87]
    };

    const toggleDarkMode = () => {
        setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
    };

    return (
        <KanbanContext.Provider value={{ state, addTask, deleteTask, moveTask, toggleDarkMode }}>
            {children}
        </KanbanContext.Provider>
    );
};

export const useKanban = () => {
    const context = useContext(KanbanContext);
    if (!context) throw new Error('useKanban must be used within a KanbanProvider');
    return context;
};