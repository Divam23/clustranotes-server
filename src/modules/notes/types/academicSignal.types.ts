export type AcademicSignal = {
    field: 'subject' | 'course' | 'branch' |
           'collegeName' | 'university' | 'semester';
    values: (string | number)[];
    weight: number;
};