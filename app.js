class Personagem {
    #vida
    #energia
    #vidaMaxima
    #energiaMaxima

    constructor(nome, vidaMaxima, energiaMaxima, danoAtaque) {
        if (new.target === Personagem) {
            throw new Error('Personagem e uma classe base e nao pode ser instanciada.')
        }

        this.nome = nome
        this.#vidaMaxima = vidaMaxima
        this.#energiaMaxima = energiaMaxima
        this.#vida = vidaMaxima
        this.#energia = energiaMaxima
        this.danoAtaque = danoAtaque
        this.defendendo = false
    }

    get vida() {
        return this.#vida
    }

    set vida(valor) {
        if (!Number.isFinite(valor)) {
            throw new RangeError('A vida precisa ser um numero.')
        }
        this.#vida = Math.max(0, Math.min(this.#vidaMaxima, valor))
    }

    get vidaMaxima() {
        return this.#vidaMaxima
    }

    get energia() {
        return this.#energia
    }

    set energia(valor) {
        if (!Number.isFinite(valor)) {
            throw new RangeError('A energia precisa ser um numero.')
        }
        this.#energia = Math.max(0, Math.min(this.#energiaMaxima, valor))
    }

    get energiaMaxima() {
        return this.#energiaMaxima
    }

    get nomeEspecial() {
        throw new Error('Cada classe deve definir seu especial.')
    }

    get custoEspecial() {
        throw new Error('Cada classe deve definir o custo do especial.')
    }

    atacar(alvo) {
        this.validarAlvo(alvo)
        return alvo.receberDano(this.danoAtaque)
    }

    defender() {
        this.defendendo = true
    }

    receberDano(dano) {
        if (!Number.isFinite(dano) || dano < 0) {
            throw new RangeError('O dano precisa ser um numero nao negativo.')
        }

        const danoFinal = this.defendendo ? Math.ceil(dano / 2) : dano
        this.defendendo = false
        this.vida -= danoFinal
        return danoFinal
    }

    gastarEnergia(custo) {
        if (this.energia < custo) {
            return false
        }
        this.energia -= custo
        return true
    }

    validarAlvo(alvo) {
        if (!(alvo instanceof Personagem)) {
            throw new TypeError('O alvo precisa ser um personagem.')
        }
    }

    usarEspecial() {
        throw new Error('Cada classe deve implementar seu proprio especial.')
    }
}

class Mago extends Personagem {
    constructor() {
        super('Mago', 80, 150, 10)
    }

    get nomeEspecial() {
        return 'Bola de Fogo'
    }

    get custoEspecial() {
        return 40
    }

    usarEspecial(alvo) {
        this.validarAlvo(alvo)
        if (!this.gastarEnergia(this.custoEspecial)) {
            return false
        }
        return alvo.receberDano(45)
    }
}

class Cacador extends Personagem {
    constructor() {
        super('Cacador', 100, 80, 18)
    }

    get nomeEspecial() {
        return 'Tiro Preciso'
    }

    get custoEspecial() {
        return 20
    }

    usarEspecial(alvo) {
        this.validarAlvo(alvo)
        if (!this.gastarEnergia(this.custoEspecial)) {
            return false
        }
        return alvo.receberDano(36)
    }
}

class Cavaleiro extends Personagem {
    constructor() {
        super('Cavaleiro', 140, 60, 14)
    }

    get nomeEspecial() {
        return 'Escudo Real'
    }

    get custoEspecial() {
        return 30
    }

    usarEspecial() {
        if (!this.gastarEnergia(this.custoEspecial)) {
            return false
        }
        const vidaAntes = this.vida
        this.vida += 30
        this.defender()
        return { cura: this.vida - vidaAntes }
    }
}

class Guerreiro extends Personagem {
    constructor() {
        super('Guerreiro', 130, 70, 20)
    }

    get nomeEspecial() {
        return 'Golpe Brutal'
    }

    get custoEspecial() {
        return 25
    }

    usarEspecial(alvo) {
        this.validarAlvo(alvo)
        if (!this.gastarEnergia(this.custoEspecial)) {
            return false
        }
        return alvo.receberDano(44)
    }
}

const opcoesDeClasse = {
    mago: Mago,
    cacador: Cacador,
    cavaleiro: Cavaleiro,
    guerreiro: Guerreiro
}

const imagensDasClasses = {
    mago: 'assets/mago.png',
    cacador: 'assets/cacador.png',
    cavaleiro: 'assets/cavaleiro.png',
    guerreiro: 'assets/guerreiro.png'
}

const selecaoClasse = document.querySelector('#classe-jogador')
const imagemMago = document.querySelector('#imagem-mago')
const imagemGuerreiro = document.querySelector('#imagem-guerreiro')
const imagemCavaleiro = document.querySelector('#imagem-cavaleiro')
const imagemCacador = document.querySelector('#imagem-cacador')
const botaoIniciar = document.querySelector('#iniciar')
const botaoReiniciar = document.querySelector('#reiniciar')
const arena = document.querySelector('#arena')
const registro = document.querySelector('#registro')
const botaoAtacar = document.querySelector('#atacar')
const botaoDefender = document.querySelector('#defender')
const botaoEspecial = document.querySelector('#especial')

let jogador
let rival
let partidaAtiva = false

selecaoClasse.addEventListener('change', () => {
    imagemMago.hidden = selecaoClasse.value !== 'mago'
    imagemGuerreiro.hidden = selecaoClasse.value !== 'guerreiro'
    imagemCavaleiro.hidden = selecaoClasse.value !== 'cavaleiro'
    imagemCacador.hidden = selecaoClasse.value !== 'cacador'
})
imagemMago.hidden = selecaoClasse.value !== 'mago'
imagemGuerreiro.hidden = selecaoClasse.value !== 'guerreiro'
imagemCavaleiro.hidden = selecaoClasse.value !== 'cavaleiro'
imagemCacador.hidden = selecaoClasse.value !== 'cacador'

botaoIniciar.addEventListener('click', () => {
    const ClasseJogador = opcoesDeClasse[selecaoClasse.value]
    jogador = new ClasseJogador()
    const outrasClasses = Object.keys(opcoesDeClasse)
        .filter((tipo) => tipo !== selecaoClasse.value)
    const classeRival = outrasClasses[Math.floor(Math.random() * outrasClasses.length)]
    const ClasseRival = opcoesDeClasse[classeRival]
    rival = new ClasseRival()
    partidaAtiva = true

    registro.textContent = ''
    arena.hidden = false
    botaoAtacar.disabled = false
    botaoDefender.disabled = false
    botaoEspecial.disabled = false
    botaoEspecial.textContent = `${jogador.nomeEspecial} (${jogador.custoEspecial} energia)`

    for (const [personagem, prefixo, classe] of [
        [jogador, 'jogador', selecaoClasse.value],
        [rival, 'rival', classeRival]
    ]) {
        document.querySelector(`#${prefixo}-nome`).textContent = personagem.nome
        document.querySelector(`#${prefixo}-imagem`).src = imagensDasClasses[classe]
        document.querySelector(`#${prefixo}-imagem`).alt = `Ilustracao do ${personagem.nome}`
        document.querySelector(`#${prefixo}-vida`).textContent =
            `Vida: ${personagem.vida} / ${personagem.vidaMaxima}`
        document.querySelector(`#${prefixo}-energia`).textContent =
            `Energia: ${personagem.energia} / ${personagem.energiaMaxima}`
        document.querySelector(`#${prefixo}-vida-barra`).style.width = '100%'
        document.querySelector(`#${prefixo}-energia-barra`).style.width = '100%'
    }

    registro.textContent = `A batalha comecou! ${jogador.nome} enfrenta ${rival.nome}.`
})

arena.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button')
    if (!partidaAtiva || !botao) {
        return
    }

    let mensagemJogador = ''
    let mensagemRival = ''

    if (botao.id === 'atacar') {
        const dano = jogador.atacar(rival)
        mensagemJogador = `${jogador.nome} atacou e causou ${dano} de dano.`
    } else if (botao.id === 'defender') {
        jogador.defender()
        mensagemJogador = `${jogador.nome} se preparou para defender o proximo ataque.`
    } else if (botao.id === 'especial') {
        const vidaRivalAntes = rival.vida
        const vidaJogadorAntes = jogador.vida
        const resultado = jogador.usarEspecial(rival)

        if (resultado === false) {
            registro.textContent =
                `${jogador.nome} nao tem energia suficiente para ${jogador.nomeEspecial}.\n${registro.textContent}`
            return
        }

        const dano = vidaRivalAntes - rival.vida
        const cura = jogador.vida - vidaJogadorAntes
        mensagemJogador = `${jogador.nome} usou ${jogador.nomeEspecial}.`
        if (dano > 0) {
            mensagemJogador += ` Causou ${dano} de dano.`
        }
        if (cura > 0) {
            mensagemJogador += ` Recuperou ${cura} de vida.`
        }
        if (jogador.defendendo) {
            mensagemJogador += ' Defesa ativada.'
        }
    } else {
        return
    }

    if (rival.vida > 0) {
        if (rival.vida <= rival.vidaMaxima / 3 && rival.energia >= rival.custoEspecial) {
            const vidaJogadorAntes = jogador.vida
            const vidaRivalAntes = rival.vida
            rival.usarEspecial(jogador)
            const dano = vidaJogadorAntes - jogador.vida
            const cura = rival.vida - vidaRivalAntes
            mensagemRival = `${rival.nome} usou ${rival.nomeEspecial}.`
            if (dano > 0) {
                mensagemRival += ` Causou ${dano} de dano.`
            }
            if (cura > 0) {
                mensagemRival += ` Recuperou ${cura} de vida.`
            }
            if (rival.defendendo) {
                mensagemRival += ' Defesa ativada.'
            }
        } else {
            const dano = rival.atacar(jogador)
            mensagemRival = `${rival.nome} atacou e causou ${dano} de dano.`
        }
    }

    for (const [personagem, prefixo] of [[jogador, 'jogador'], [rival, 'rival']]) {
        document.querySelector(`#${prefixo}-vida`).textContent =
            `Vida: ${personagem.vida} / ${personagem.vidaMaxima}`
        document.querySelector(`#${prefixo}-energia`).textContent =
            `Energia: ${personagem.energia} / ${personagem.energiaMaxima}`
        document.querySelector(`#${prefixo}-vida-barra`).style.width =
            `${(personagem.vida / personagem.vidaMaxima) * 100}%`
        document.querySelector(`#${prefixo}-energia-barra`).style.width =
            `${(personagem.energia / personagem.energiaMaxima) * 100}%`
    }

    let mensagemFim = ''
    if (rival.vida === 0) {
        mensagemFim = 'Voce venceu a batalha!'
    } else if (jogador.vida === 0) {
        mensagemFim = 'Voce perdeu a batalha.'
    }

    if (mensagemFim) {
        partidaAtiva = false
        botaoAtacar.disabled = true
        botaoDefender.disabled = true
        botaoEspecial.disabled = true
    }

    registro.textContent =
        `${mensagemJogador}\n${mensagemRival ? `${mensagemRival}\n` : ''}` +
        `${mensagemFim ? `${mensagemFim}\n` : ''}${registro.textContent}`
})

botaoReiniciar.addEventListener('click', () => {
    partidaAtiva = false
    arena.hidden = true
    registro.textContent = ''
})
