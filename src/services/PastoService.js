export default class PastoService {
    constructor() {
        this.baseURL = 'https://projetoagro.onrender.com/'
    }

    async getAll() {
        try {
            const response = await fetch(`${this.baseURL}/pasto/get-all`)
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Erro ao buscar pastos:', error)
            throw error
        }
    }

    async getById(pastoId) {
        try {
            const response = await fetch(
                `${this.baseURL}/pasto/get-one/${pastoId}`
            )
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Erro ao buscar pasto:', error)
            throw error
        }
    }

    async getByInvernada(invernadaId) {
        try {
            const response = await fetch(
                `${this.baseURL}/pasto/invernada/${invernadaId}`
            )
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Erro ao buscar pastos:', error)
            throw error
        }
    }

    async insert(pasto) {
        try {
            const response = await fetch(`${this.baseURL}/pasto`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(pasto),
            })

            const data = await response.json()

            return {
                status: response.status,
                message: response.ok
                    ? 'Pasto cadastrado com sucesso'
                    : data,
            }
        } catch (error) {
            console.error('Erro ao inserir pasto:', error)
            throw error
        }
    }

    async update(pasto) {
        try {
            const response = await fetch(`${this.baseURL}/pasto`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(pasto),
            })

            const data = await response.json()

            return {
                status: response.status,
                message: response.ok
                    ? 'Pasto atualizado com sucesso'
                    : data,
            }
        } catch (error) {
            console.error('Erro ao atualizar pasto:', error)
            throw error
        }
    }

    async delete(pastoId) {
        try {
            const response = await fetch(`${this.baseURL}/pasto/${pastoId}`, {
                method: 'DELETE',
            })

            const data = await response.json()

            return {
                status: response.status,
                message: response.ok
                    ? 'Pasto excluído com sucesso'
                    : data,
            }
        } catch (error) {
            console.error('Erro ao excluir pasto:', error)
            throw error
        }
    }
}
