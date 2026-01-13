export default class InvernadaService {
    constructor() {
        this.baseURL = 'https://projetoagro.onrender.com/';
    }

    async getAll() {
        try {
            const response = await fetch(`${this.baseURL}/invernada/get-all`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar invernadas:', error);
            throw error;
        }
    }

    async getById(invernadaId) {
        try {
            const response = await fetch(
                `${this.baseURL}/invernada/get-one/id/${invernadaId}`
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar invernada por ID:', error);
            throw error;
        }
    }

    async getByNome(invernadaNome) {
        try {
            const response = await fetch(
                `${this.baseURL}/invernada/get-one/string/${invernadaNome}`
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar invernada por nome:', error);
            throw error;
        }
    }

    async insert(invernada) {
        try {
            const response = await fetch(`${this.baseURL}/invernada`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(invernada)
            });

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Invernada cadastrada com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao inserir invernada:', error);
            throw error;
        }
    }

    async update(invernada) {
        try {
            const response = await fetch(`${this.baseURL}/invernada`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(invernada)
            });

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Invernada atualizada com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao atualizar invernada:', error);
            throw error;
        }
    }

    async delete(invernadaId) {
        try {
            const response = await fetch(
                `${this.baseURL}/invernada/${invernadaId}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Invernada excluída com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao excluir invernada:', error);
            throw error;
        }
    }
}
