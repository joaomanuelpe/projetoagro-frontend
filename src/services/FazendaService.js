export default class FazendaService {
    constructor() {
        this.baseURL = 'https://projetoagro.onrender.com/';
    }

    async getAll() {
        try {
            const response = await fetch(`${this.baseURL}/fazenda/get-all`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar fazendas:', error);
            throw error;
        }
    }

    async getById(fazendaId) {
        try {
            const response = await fetch(
                `${this.baseURL}/fazenda/get-one/id/${fazendaId}`
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar fazenda por ID:', error);
            throw error;
        }
    }

    async getByNome(fazendaNome) {
        try {
            const response = await fetch(
                `${this.baseURL}/fazenda/get-one/string/${fazendaNome}`
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar fazenda por nome:', error);
            throw error;
        }
    }

    async insert(fazenda) {
        try {
            const response = await fetch(`${this.baseURL}/fazenda`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(fazenda)
            });

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Fazenda cadastrada com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao inserir fazenda:', error);
            throw error;
        }
    }

    async update(fazenda) {
        try {
            const response = await fetch(`${this.baseURL}/fazenda`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(fazenda)
            });

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Fazenda atualizada com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao atualizar fazenda:', error);
            throw error;
        }
    }

    async delete(fazendaId) {
        try {
            const response = await fetch(
                `${this.baseURL}/fazenda/${fazendaId}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            return {
                status: response.status,
                message: response.ok
                    ? 'Fazenda excluída com sucesso'
                    : data
            };
        } catch (error) {
            console.error('Erro ao excluir fazenda:', error);
            throw error;
        }
    }
}
