// src/types.ts

export type Priority = 'Low' | 'Medium' | 'High';

export interface Label {
    id: string;
    text: string;
    color: string;
}

export interface Task {
    id: string;
    title: string;
    description: string; // توضیحات اختیاری [cite: 94]
    priority: Priority;
    labels: string[]; // آیدی برچسب‌های انتخاب شده [cite: 173]
    columnId: string; // برای جابه‌جایی بین ستون‌ها [cite: 170]
    createdAt: number; // برای مرتب‌سازی بر اساس تاریخ [cite: 111]
}

export interface Column {
    id: string;
    title: string;
}

export interface KanbanState {
    columns: Column[];
    tasks: Task[];
    labels: Label[];
    darkMode: boolean;
}