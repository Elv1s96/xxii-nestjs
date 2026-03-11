export type ApiMethod = (...args: any[]) => Promise<any> | any;

export interface ApiUnit {
    [methodName: string]: any;
}
