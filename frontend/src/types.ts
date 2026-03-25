export interface Categoria {
    id: number;
    nome: string;
}

export interface Spesa {
    id: number;
    data: string;
    descrizione: string;
    importo: string; // Django lo manda come stringa per precisione decimale
    categoria: number;
    categoria_nome: string;
}