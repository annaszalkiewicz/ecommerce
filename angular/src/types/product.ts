export interface Product {
    id: number;
    name: string;
    description: string;
    imgUrl: string;
    price: number;
    stock: number;
    category: string;
}

export interface ProductsState {
    productsList: Product[];
    isLoading: boolean;
    error?: Error;
}
