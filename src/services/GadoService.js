export default class GadoService {
    constructor() {
        this.baseURL = 'https://projetoagro.onrender.com/';
    }

    async getAll() {
        try {
            const response = await fetch(`${this.baseURL}/gado/get-all`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar gados:', error);
            throw error;
        }
    }

    async getByNome(gadoNome) {
        try {
            const response = await fetch(
                `${this.baseURL}/gado/get-one/${gadoNome}`
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar gado por nome:', error);
            throw error;
        }
    }

    async insert(gado) {
        try {
            const response = await fetch(`${this.baseURL}/gado`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gado)
            });

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Gado cadastrado com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao inserir gado:', error);
            throw error;
        }
    }

    async update(gado) {
        try {
            const response = await fetch(`${this.baseURL}/gado`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gado)
            });

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Gado atualizado com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao atualizar gado:', error);
            throw error;
        }
    }

    async delete(gadoNome) {
        try {
            const response = await fetch(
                `${this.baseURL}/gado/${gadoNome}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Gado excluído com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao excluir gado:', error);
            throw error;
        }
    }
}
