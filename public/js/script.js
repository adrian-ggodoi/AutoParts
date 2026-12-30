// ==========================================================
// AutoParts - JavaScript (Validacoes e funcoes)
// ==========================================================

document.addEventListener('DOMContentLoaded', function () {
  const sidebar = document.querySelector('.sidebar');
  const menuToggle = document.querySelector('#btnMenu');

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', function () {
      sidebar.classList.toggle('aberta');
    });
  }

  const alertas = document.querySelectorAll('.alerta');

  alertas.forEach(function (alerta) {
    setTimeout(function () {
      alerta.style.opacity = '0';

      setTimeout(function () {
        alerta.remove();
      }, 300);
    }, 30000);
  });

  window.confirmarExclusao = function (url) {
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      window.location.href = url;
    }
  };

  window.validarProduto = function () {
    const codigo = document.querySelector('[name="codigo"]');
    const nome = document.querySelector('[name="nome"]');
    const categoria = document.querySelector('[name="categoria_id"]');
    const estoqueMinimo = document.querySelector('[name="estoque_minimo"]');
    const porcentagemLucro = document.querySelector('[name="porcentagem_lucro"]');

    if (!codigo || !codigo.value.trim()) {
      alert('Informe o código do produto.');
      return false;
    }

    if (!nome || !nome.value.trim()) {
      alert('Informe o nome do produto.');
      return false;
    }

    if (!categoria || !categoria.value) {
      alert('Selecione uma categoria.');
      return false;
    }

    if (estoqueMinimo && Number(estoqueMinimo.value) < 0) {
      alert('O estoque mínimo não pode ser negativo.');
      return false;
    }

    if (porcentagemLucro && Number(porcentagemLucro.value) < 0) {
      alert('A porcentagem de lucro não pode ser negativa.');
      return false;
    }

    return true;
  };

  window.validarEntrada = function () {
    const produto = document.querySelector('[name="produto_id"]');
    const quantidade = document.querySelector('[name="quantidade"]');
    const precoCompra = document.querySelector('[name="preco_compra"]');

    if (produto && !produto.value) {
      alert('Selecione um produto.');
      return false;
    }

    if (quantidade && Number(quantidade.value) <= 0) {
      alert('A quantidade deve ser maior que zero.');
      return false;
    }

    if (precoCompra && Number(String(precoCompra.value).replace(',', '.')) <= 0) {
      alert('Informe um preço de compra maior que zero.');
      return false;
    }

    return true;
  };

  function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  const formSaida = document.getElementById('formSaida');
  const selectProdutoSaida = document.getElementById('produtoSaida');
  const inputQuantidadeSaida = document.getElementById('quantidadeSaida');
  const botaoAdicionarSaida = document.getElementById('adicionarCarrinhoSaida');
  const corpoCarrinhoSaida = document.getElementById('carrinhoSaida');
  const inputPrecoVendaSaida = document.getElementById('precoVendaSaida');
  const inputFreteSaida = document.getElementById('freteSaida');
  const totalProdutosSaida = document.getElementById('totalProdutosSaida');
  const totalFreteSaida = document.getElementById('totalFreteSaida');
  const totalSaida = document.getElementById('totalSaida');
  const camposCarrinhoSaida = document.getElementById('camposCarrinhoSaida');
  const clienteSaida = document.getElementById('clienteSaida');
  const avisoEstoqueCarrinho = document.getElementById('avisoEstoqueCarrinho');

  let carrinhoSaida = [];

  function atualizarPrecoVendaSaidaSelecionado() {
    if (!selectProdutoSaida || !inputPrecoVendaSaida) return;

    if (!selectProdutoSaida.value) {
      inputPrecoVendaSaida.value = '';
      return;
    }

    const opcao = selectProdutoSaida.options[selectProdutoSaida.selectedIndex];
    const preco = Number(String(opcao.getAttribute('data-preco') || '0').replace(',', '.'));
    inputPrecoVendaSaida.value = preco > 0 ? preco.toFixed(2) : '';
  }

  if (selectProdutoSaida) {
    selectProdutoSaida.addEventListener('change', atualizarPrecoVendaSaidaSelecionado);
    selectProdutoSaida.addEventListener('click', atualizarPrecoVendaSaidaSelecionado);
  }

  if (inputPrecoVendaSaida) {
    inputPrecoVendaSaida.addEventListener('click', atualizarPrecoVendaSaidaSelecionado);
  }

  if (inputFreteSaida) {
    inputFreteSaida.addEventListener('input', renderizarCarrinhoSaida);
  }

  function atualizarAvisoEstoqueCarrinho() {
    if (!avisoEstoqueCarrinho) return;

    const itensAbaixoDoMinimo = carrinhoSaida.filter(function (item) {
      const opcao = selectProdutoSaida
        ? Array.from(selectProdutoSaida.options).find(o => String(o.value) === String(item.id))
        : null;
      const minimo = Number(item.minimo ?? (opcao && opcao.getAttribute('data-minimo')) ?? 0);
      return Number.isFinite(minimo) && item.estoqueAtual - item.quantidade <= minimo;
    });

    if (itensAbaixoDoMinimo.length) {
      avisoEstoqueCarrinho.hidden = false;
      avisoEstoqueCarrinho.textContent = 'Atenção: Esta venda deixará o estoque no mínimo ou abaixo dele. A venda poderá até ser concluída, mas será necessário comprar novamente depois: ' +
        itensAbaixoDoMinimo.map(item => {
          const restante = item.estoqueAtual - item.quantidade;
          return `${item.nome} (restarão apenas ${restante} unidade(s); estoque mínimo: ${item.minimo}).`;
        }).join(' ');
    } else {
      avisoEstoqueCarrinho.hidden = true;
      avisoEstoqueCarrinho.textContent = '';
    }
  }

  function renderizarCarrinhoSaida() {
    if (!corpoCarrinhoSaida || !totalSaida || !totalProdutosSaida || !totalFreteSaida) return;

    if (carrinhoSaida.length === 0) {
      corpoCarrinhoSaida.innerHTML =
        '<tr><td colspan="5" class="vazio">Nenhuma peça adicionada.</td></tr>';

      const frete = inputFreteSaida ? Number(String(inputFreteSaida.value || '0').replace(',', '.')) || 0 : 0;
      totalProdutosSaida.textContent = '0,00';
      totalFreteSaida.textContent = formatarMoeda(frete);
      totalSaida.textContent = formatarMoeda(frete);
      atualizarAvisoEstoqueCarrinho();
      return;
    }

    corpoCarrinhoSaida.innerHTML = carrinhoSaida.map(function (item, indice) {
      const totalItem = item.quantidade * item.preco;

      return `
        <tr>
          <td>${item.codigo} — ${item.nome}</td>
          <td>${item.quantidade}</td>
          <td>R$ ${formatarMoeda(item.preco)}</td>
          <td>R$ ${formatarMoeda(totalItem)}</td>
          <td>
            <button
              type="button"
              class="btn btn-mini btn-perigo"
              data-remover-saida="${indice}">
              Remover
            </button>
          </td>
        </tr>
      `;
    }).join('');

    const total = carrinhoSaida.reduce(function (soma, item) {
      return soma + (item.quantidade * item.preco);
    }, 0);

    const frete = inputFreteSaida ? Number(String(inputFreteSaida.value || '0').replace(',', '.')) || 0 : 0;
    totalProdutosSaida.textContent = formatarMoeda(total);
    totalFreteSaida.textContent = formatarMoeda(frete);
    totalSaida.textContent = formatarMoeda(total + frete);
    atualizarAvisoEstoqueCarrinho();
  }

  if (
    botaoAdicionarSaida &&
    selectProdutoSaida &&
    inputQuantidadeSaida
  ) {
    botaoAdicionarSaida.addEventListener('click', function () {
      if (!selectProdutoSaida.value) {
        alert('Selecione uma peça.');
        return;
      }

      const opcao =
        selectProdutoSaida.options[selectProdutoSaida.selectedIndex];

      const quantidade = Number(inputQuantidadeSaida.value);

      const estoque = Number(
        opcao.getAttribute('data-estoque') || 0
      );

      const preco = Number(
        String(opcao.getAttribute('data-preco') || '0').replace(',', '.')
      );
      const minimo = Number(opcao.getAttribute('data-minimo') || 0);

      if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert('Informe uma quantidade inteira maior que zero.');
        inputQuantidadeSaida.focus();
        return;
      }

      if (preco <= 0) {
        alert('Este produto ainda não possui preço de compra registrado.');
        return;
      }

      const existente = carrinhoSaida.find(function (item) {
        return String(item.id) === String(selectProdutoSaida.value);
      });

      const quantidadeAtual = existente
        ? existente.quantidade + quantidade
        : quantidade;

      if (quantidadeAtual > estoque) {
        alert('A quantidade informada é maior que o estoque disponível.');
        return;
      }

      if (existente) {
        existente.quantidade += quantidade;
        existente.estoqueAtual = estoque;
        existente.minimo = minimo;
      } else {
        carrinhoSaida.push({
          id: selectProdutoSaida.value,
          codigo: opcao.getAttribute('data-codigo'),
          nome: opcao.getAttribute('data-nome'),
          quantidade: quantidade,
          preco: preco,
          estoqueAtual: estoque,
          minimo: minimo
        });
      }

      inputQuantidadeSaida.value = 1;
      atualizarPrecoVendaSaidaSelecionado();

      renderizarCarrinhoSaida();
    });
  }

  if (corpoCarrinhoSaida) {
    corpoCarrinhoSaida.addEventListener('click', function (event) {
      const botaoRemover = event.target.closest('[data-remover-saida]');

      if (!botaoRemover) return;

      const indice = Number(
        botaoRemover.getAttribute('data-remover-saida')
      );

      carrinhoSaida.splice(indice, 1);

      renderizarCarrinhoSaida();
    });
  }

  if (formSaida && camposCarrinhoSaida) {
    formSaida.addEventListener('submit', function (event) {
      if (!clienteSaida || !clienteSaida.value) {
        event.preventDefault();
        alert('Selecione um cliente.');
        return;
      }

      const frete = inputFreteSaida ? Number(String(inputFreteSaida.value || '0').replace(',', '.')) : 0;
      if (!Number.isFinite(frete) || frete < 0) {
        event.preventDefault();
        alert('Informe um frete válido.');
        return;
      }

      if (carrinhoSaida.length === 0) {
        event.preventDefault();
        alert('Adicione pelo menos uma peça ao carrinho.');
        return;
      }

      camposCarrinhoSaida.innerHTML = '';

      carrinhoSaida.forEach(function (item) {
        const produto = document.createElement('input');

        produto.type = 'hidden';
        produto.name = 'produto_ids[]';
        produto.value = item.id;

        camposCarrinhoSaida.appendChild(produto);

        const quantidade = document.createElement('input');

        quantidade.type = 'hidden';
        quantidade.name = 'quantidades[]';
        quantidade.value = item.quantidade;

        camposCarrinhoSaida.appendChild(quantidade);
      });
    });
  }

  const formEntrada = document.getElementById('formEntrada');
  const selectProdutoEntrada = document.getElementById('produtoEntrada');
  const inputQuantidadeEntrada = document.getElementById('quantidadeEntrada');
  const inputPrecoCompraEntrada = document.getElementById('precoCompraEntrada');
  const botaoAdicionarEntrada = document.getElementById('adicionarCarrinhoEntrada');
  const corpoCarrinhoEntrada = document.getElementById('carrinhoEntrada');
  const inputFreteEntrada = document.getElementById('freteEntrada');
  const totalProdutosEntrada = document.getElementById('totalProdutosEntrada');
  const totalFreteEntrada = document.getElementById('totalFreteEntrada');
  const totalEntrada = document.getElementById('totalEntrada');
  const camposCarrinhoEntrada = document.getElementById('camposCarrinhoEntrada');
  const fornecedorEntrada = document.getElementById('fornecedorEntrada');

  let carrinhoEntrada = [];

  if (inputFreteEntrada) {
    inputFreteEntrada.addEventListener('input', renderizarCarrinhoEntrada);
  }

  function renderizarCarrinhoEntrada() {
    if (!corpoCarrinhoEntrada || !totalEntrada || !totalProdutosEntrada || !totalFreteEntrada) return;

    if (carrinhoEntrada.length === 0) {
      corpoCarrinhoEntrada.innerHTML =
        '<tr><td colspan="5" class="vazio">Nenhuma peça adicionada.</td></tr>';

      const frete = inputFreteEntrada ? Number(String(inputFreteEntrada.value || '0').replace(',', '.')) || 0 : 0;
      totalProdutosEntrada.textContent = '0,00';
      totalFreteEntrada.textContent = formatarMoeda(frete);
      totalEntrada.textContent = formatarMoeda(frete);

      return;
    }

    corpoCarrinhoEntrada.innerHTML = carrinhoEntrada.map(function (item, indice) {
      const totalItem = item.quantidade * item.preco;

      return `
        <tr>
          <td>${item.codigo} — ${item.nome}</td>
          <td>${item.quantidade}</td>
          <td>R$ ${formatarMoeda(item.preco)}</td>
          <td>R$ ${formatarMoeda(totalItem)}</td>
          <td>
            <button
              type="button"
              class="btn btn-mini btn-perigo"
              data-remover-entrada="${indice}">
              Remover
            </button>
          </td>
        </tr>
      `;
    }).join('');

    const total = carrinhoEntrada.reduce(function (soma, item) {
      return soma + (item.quantidade * item.preco);
    }, 0);

    const frete = inputFreteEntrada ? Number(String(inputFreteEntrada.value || '0').replace(',', '.')) || 0 : 0;
    totalProdutosEntrada.textContent = formatarMoeda(total);
    totalFreteEntrada.textContent = formatarMoeda(frete);
    totalEntrada.textContent = formatarMoeda(total + frete);
  }

  if (
    botaoAdicionarEntrada &&
    selectProdutoEntrada &&
    inputQuantidadeEntrada &&
    inputPrecoCompraEntrada
  ) {
    botaoAdicionarEntrada.addEventListener('click', function () {
      if (!selectProdutoEntrada.value) {
        alert('Selecione uma peça.');
        return;
      }

      const opcao =
        selectProdutoEntrada.options[
        selectProdutoEntrada.selectedIndex
        ];

      const quantidade =
        Number(inputQuantidadeEntrada.value);

      const preco =
        Number(
          String(inputPrecoCompraEntrada.value).replace(',', '.')
        );

      if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert('Informe uma quantidade inteira maior que zero.');
        inputQuantidadeEntrada.focus();
        return;
      }

      if (!preco || preco <= 0) {
        alert('Informe um preço de compra maior que zero.');
        inputPrecoCompraEntrada.focus();
        return;
      }

      const existente = carrinhoEntrada.find(function (item) {
        return String(item.id) === String(selectProdutoEntrada.value);
      });

      if (existente) {
        existente.quantidade += quantidade;
        existente.preco = preco;
      } else {
        carrinhoEntrada.push({
          id: selectProdutoEntrada.value,
          codigo: opcao.getAttribute('data-codigo'),
          nome: opcao.getAttribute('data-nome'),
          quantidade: quantidade,
          preco: preco
        });
      }

      inputQuantidadeEntrada.value = 1;
      inputPrecoCompraEntrada.value = '';

      renderizarCarrinhoEntrada();
    });
  }

  if (corpoCarrinhoEntrada) {
    corpoCarrinhoEntrada.addEventListener('click', function (event) {
      const botaoRemover =
        event.target.closest('[data-remover-entrada]');

      if (!botaoRemover) return;

      const indice =
        Number(
          botaoRemover.getAttribute('data-remover-entrada')
        );

      carrinhoEntrada.splice(indice, 1);

      renderizarCarrinhoEntrada();
    });
  }

  if (formEntrada && camposCarrinhoEntrada) {
    formEntrada.addEventListener('submit', function (event) {
      if (!fornecedorEntrada || !fornecedorEntrada.value) {
        event.preventDefault();

        alert('Selecione um fornecedor.');

        return;
      }

      const frete = inputFreteEntrada ? Number(String(inputFreteEntrada.value || '0').replace(',', '.')) : 0;
      if (!Number.isFinite(frete) || frete < 0) {
        event.preventDefault();
        alert('Informe um frete válido.');
        return;
      }

      if (carrinhoEntrada.length === 0) {
        event.preventDefault();

        alert('Adicione pelo menos uma peça ao carrinho.');

        return;
      }

      camposCarrinhoEntrada.innerHTML = '';

      carrinhoEntrada.forEach(function (item) {
        const produto = document.createElement('input');

        produto.type = 'hidden';
        produto.name = 'produto_ids[]';
        produto.value = item.id;

        camposCarrinhoEntrada.appendChild(produto);

        const quantidade = document.createElement('input');

        quantidade.type = 'hidden';
        quantidade.name = 'quantidades[]';
        quantidade.value = item.quantidade;

        camposCarrinhoEntrada.appendChild(quantidade);

        const preco = document.createElement('input');

        preco.type = 'hidden';
        preco.name = 'precos_compra[]';
        preco.value = item.preco;

        camposCarrinhoEntrada.appendChild(preco);
      });
    });
  }

  renderizarCarrinhoSaida();
  renderizarCarrinhoEntrada();

  // Preferências visuais e pesquisas rápidas nas telas de entrada/saída.
  const temaSalvo = localStorage.getItem('autoparts-tema');
  if (temaSalvo === 'claro') document.body.classList.add('tema-claro');
  const botaoTema = document.getElementById('alternarTema');
  function atualizarRotuloTema() {
    if (botaoTema) botaoTema.textContent = document.body.classList.contains('tema-claro') ? 'Tema escuro' : 'Tema claro';
  }
  atualizarRotuloTema();
  if (botaoTema) botaoTema.addEventListener('click', function () {
    document.body.classList.toggle('tema-claro');
    localStorage.setItem('autoparts-tema', document.body.classList.contains('tema-claro') ? 'claro' : 'escuro');
    atualizarRotuloTema();
  });

  function configurarBusca(inputId, selectId) {
    const input = document.getElementById(inputId);
    const select = document.getElementById(selectId);
    if (!input || !select) return;
    const listId = inputId + 'Opcoes';
    const datalist = document.createElement('datalist');
    datalist.id = listId;
    Array.from(select.options).filter(o => o.value).forEach(function (op) {
      const opt = document.createElement('option');
      opt.value = op.textContent.trim() + (op.dataset.search ? ' — ' + op.dataset.search : '');
      datalist.appendChild(opt);
    });
    input.setAttribute('list', listId);
    input.after(datalist);
    input.addEventListener('input', function () {
      const termo = input.value.trim().toLocaleLowerCase('pt-BR');
      const opcoes = Array.from(select.options).filter(o => o.value);
      const exata = opcoes.find(o => o.textContent.trim().toLocaleLowerCase('pt-BR') === termo || (o.textContent.trim() + ' — ' + (o.dataset.search || '')).toLocaleLowerCase('pt-BR') === termo);
      if (exata) { select.value = exata.value; return; }
      const correspondencias = opcoes.filter(o => ((o.dataset.search || '') + ' ' + o.textContent).toLocaleLowerCase('pt-BR').includes(termo));
      if (termo && correspondencias.length === 1) select.value = correspondencias[0].value;
      else if (!termo) select.value = '';
      else select.value = '';
    });
    input.addEventListener('change', function () {
      const termo = input.value.trim().toLocaleLowerCase('pt-BR');
      const opcoes = Array.from(select.options).filter(o => o.value);
      const escolhida = opcoes.find(o => o.textContent.trim().toLocaleLowerCase('pt-BR') === termo || (o.textContent.trim() + ' — ' + (o.dataset.search || '')).toLocaleLowerCase('pt-BR') === termo) ||
        opcoes.find(o => (o.dataset.search || '').toLocaleLowerCase('pt-BR') === termo);
      if (escolhida) select.value = escolhida.value;
      else if (termo) { alert('Selecione um resultado válido da lista.'); select.value = ''; input.focus(); }
    });
  }
  configurarBusca('buscaFornecedorEntrada', 'fornecedorEntrada');
  configurarBusca('buscaProdutoEntrada', 'produtoEntrada');
  configurarBusca('buscaClienteSaida', 'clienteSaida');
  configurarBusca('buscaProdutoSaida', 'produtoSaida');
  configurarBusca('buscaProdutoHistorico', 'produtoHistorico');

  // A pesquisa de consulta usa sugestões nativas (seta/lista) e envia o termo digitado.
  const buscaConsultaProduto = document.getElementById('buscaConsultaProduto');
  if (buscaConsultaProduto) {
    buscaConsultaProduto.addEventListener('change', function () {
      const termo = buscaConsultaProduto.value.trim();
      const opcao = Array.from(document.querySelectorAll('#opcoesConsultaProduto option')).find(function (o) { return o.value.toLocaleLowerCase('pt-BR') === termo.toLocaleLowerCase('pt-BR'); });
      if (opcao) buscaConsultaProduto.value = opcao.value;
    });
  }

  // Consulta de CEP pelo serviço público ViaCEP.
  document.querySelectorAll('[data-cep]').forEach(function (cep) {
    cep.addEventListener('blur', async function () {
      const numero = cep.value.replace(/\D/g, '');
      if (numero.length !== 8) return;
      try {
        const resposta = await fetch('https://viacep.com.br/ws/' + numero + '/json/');
        if (!resposta.ok) throw new Error('Falha ao consultar CEP');
        const dados = await resposta.json();
        if (dados.erro) { alert('CEP não encontrado.'); return; }
        const form = cep.form;
        ['estado','cidade','bairro','rua'].forEach(function (campo) {
          const el = form.querySelector('[name="' + campo + '"]');
          if (!el) return;
          const valor = campo === 'estado' ? dados.uf : campo === 'cidade' ? dados.localidade : campo === 'bairro' ? dados.bairro : dados.logradouro;
          if (valor) el.value = valor;
        });
        cep.value = numero.slice(0,5) + '-' + numero.slice(5);
      } catch (e) { console.warn('Não foi possível consultar o CEP.', e); }
    });
    cep.addEventListener('input', function () {
      const n = cep.value.replace(/\D/g, '').slice(0,8);
      cep.value = n.length > 5 ? n.slice(0,5) + '-' + n.slice(5) : n;
    });
  });

  // Verificações de formato; o CNPJ também consulta a BrasilAPI quando preenchido.
  document.querySelectorAll('[data-validar="email"]').forEach(el => el.addEventListener('blur', function () {
    if (el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value)) { el.setCustomValidity('Informe um e-mail em formato válido.'); el.reportValidity(); }
    else el.setCustomValidity('');
  }));
  document.querySelectorAll('[data-validar="telefone"]').forEach(el => el.addEventListener('blur', function () {
    const n = el.value.replace(/\D/g, '');
    if (el.value && (n.length < 10 || n.length > 11)) { el.setCustomValidity('Informe um telefone com DDD (10 ou 11 dígitos).'); el.reportValidity(); }
    else el.setCustomValidity('');
  }));
  document.querySelectorAll('[data-validar="cpf"]').forEach(el => el.addEventListener('blur', function () {
    const n = el.value.replace(/\D/g, '');
    if (!el.value) return;
    let valido = n.length === 11 && !/^([0-9])\1{10}$/.test(n);
    if (valido) {
      for (let t = 9; t < 11; t++) { let soma = 0; for (let i = 0; i < t; i++) soma += Number(n[i]) * (t + 1 - i); let d = (soma * 10) % 11; if (d === 10) d = 0; if (d !== Number(n[t])) valido = false; }
    }
    el.setCustomValidity(valido ? '' : 'CPF inválido. Confira os números informados.'); if (!valido) el.reportValidity();
  }));
  document.querySelectorAll('[data-validar="cnpj"]').forEach(el => el.addEventListener('blur', async function () {
    const n = el.value.replace(/\D/g, ''); if (!n) return;
    if (n.length !== 14 || /^([0-9])\1{13}$/.test(n)) { el.setCustomValidity('Informe um CNPJ com 14 dígitos.'); el.reportValidity(); return; }
    try {
      const r = await fetch('https://brasilapi.com.br/api/cnpj/v1/' + n);
      if (!r.ok) { el.setCustomValidity('CNPJ não encontrado ou inválido na BrasilAPI.'); el.reportValidity(); }
      else { el.setCustomValidity(''); }
    } catch (e) { el.setCustomValidity('Não foi possível consultar o CNPJ agora. Confira a conexão e tente novamente.'); el.reportValidity(); }
  }));

  const ordenarEstoque = document.getElementById('ordenarEstoque');
  if (ordenarEstoque) ordenarEstoque.addEventListener('click', function () {
    const tabela = ordenarEstoque.closest('table'); const tbody = tabela && tabela.querySelector('tbody');
    if (!tbody) return;
    const linhas = Array.from(tbody.querySelectorAll('tr')).filter(tr => tr.cells.length > 1);
    const baixoPrimeiro = ordenarEstoque.dataset.ordem === 'normal';
    linhas.sort((a,b) => {
      const statusA = a.cells[a.cells.length-1].textContent.toLocaleLowerCase('pt-BR');
      const statusB = b.cells[b.cells.length-1].textContent.toLocaleLowerCase('pt-BR');
      const baixaA = statusA.includes('baixo') || statusA.includes('sem estoque');
      const baixaB = statusB.includes('baixo') || statusB.includes('sem estoque');
      return baixaA === baixaB ? 0 : (baixoPrimeiro ? (baixaA ? -1 : 1) : (baixaA ? 1 : -1));
    });
    linhas.forEach(tr => tbody.appendChild(tr));
    ordenarEstoque.dataset.ordem = baixoPrimeiro ? 'baixo' : 'normal';
    ordenarEstoque.textContent = baixoPrimeiro ? 'Baixo primeiro ↕' : 'Normal primeiro ↕';
  });

});