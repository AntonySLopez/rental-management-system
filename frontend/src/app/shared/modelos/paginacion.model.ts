export interface RespuestaPaginada<T>{
    data: T[];
    total: number;
    page: number;
    limit: number
};