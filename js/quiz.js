        (function () {
            "use strict";

            // ---------- gabarito ----------
            const gabarito = {
                pergunta1: { tipo: "radio", valor: "1895" },
                pergunta2: { tipo: "radio", valor: "Zico" },
                pergunta3: { tipo: "texto", valor: "Filipe Luís" },
                pergunta4: { tipo: "preenchido" },
                pergunta5: { tipo: "data", valor: "1981-12-13" },
                pergunta6: { tipo: "checkbox", valor: ["Vermelho", "Preto"] },
                pergunta7: { tipo: "arquivo" },
                pergunta8: { tipo: "select", valor: "RJ" },
                pergunta9: { tipo: "texto", valor: "Arrascaeta" }
            };

            const rotulos = {
                pergunta1: "Ano de fundação do Flamengo",
                pergunta2: "Maior artilheiro da história",
                pergunta3: "Técnico multicampeão em 2025",
                pergunta4: "Senha de acordo com o Flamengo",
                pergunta5: "Data do Título Mundial",
                pergunta6: "Cores do Flamengo",
                pergunta7: "Arquivo relacionado ao Flamengo",
                pergunta8: "Estado do Flamengo",
                pergunta9: "Nome do jogador da foto"
            };

            const form = document.getElementById("quiz-form");

            function normalizar(txt) {
                return txt
                    .toString()
                    .trim()
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "");
            }

            // ---------- progresso ----------
            function contarRespondidas() {
                let total = 0;
                Object.keys(gabarito).forEach((nome) => {
                    const info = gabarito[nome];
                    let ok = false;
                    if (info.tipo === "radio") {
                        ok = !!form.querySelector(`input[name="${nome}"]:checked`);
                    } else if (info.tipo === "checkbox") {
                        ok = form.querySelectorAll(`input[name="${nome}"]:checked`).length > 0;
                    } else if (info.tipo === "arquivo") {
                        ok = form.querySelector(`#p7`).files.length > 0;
                    } else {
                        const campo = form.querySelector(`[name="${nome}"]`);
                        ok = campo && campo.value.trim().length > 0;
                    }
                    const badge = form.querySelector(`.pergunta-numero[data-num="${nome.replace("pergunta", "")}"]`);
                    if (badge) badge.classList.toggle("respondida", ok);
                    if (ok) total++;
                });
                document.getElementById("prog-atual").textContent = total;
                document.getElementById("prog-barra").style.width = (total / 9 * 100) + "%";
            }

            form.addEventListener("input", contarRespondidas);
            form.addEventListener("change", contarRespondidas);
            contarRespondidas();

            // ---------- mostrar/ocultar senha ----------
            const campoSenha = document.getElementById("p4");
            const toggleSenha = document.getElementById("toggle-senha");
            toggleSenha.addEventListener("click", function () {
                const mostrando = campoSenha.type === "text";
                campoSenha.type = mostrando ? "password" : "text";
                toggleSenha.textContent = mostrando ? "MOSTRAR" : "OCULTAR";
            });

            // ---------- força da senha (feedback lúdico, tema flamengo) ----------
            const forcaBarra = document.getElementById("forca-barra");
            const forcaTexto = document.getElementById("forca-texto");
            campoSenha.addEventListener("input", function () {
                const v = campoSenha.value;
                const temFlaTermo = /(mengo|fla|urubu|zico|mengao|rubro|1895)/i.test(v);
                let pontos = Math.min(v.length, 10) * 6;
                if (temFlaTermo) pontos = Math.min(100, pontos + 30);
                forcaBarra.style.width = pontos + "%";
                forcaBarra.style.background = pontos > 70 ? "#2f7d5c" : pontos > 35 ? "#b7403b" : "#c9c1b3";
                if (!v) {
                    forcaTexto.textContent = 'Dica: use algo como "mengão81" ou "urubu1895".';
                } else if (temFlaTermo) {
                    forcaTexto.textContent = "Isso sim é senha de Nação Rubro-Negra! 🔴⚫";
                } else {
                    forcaTexto.textContent = "Que tal incluir algo do Mengão na senha?";
                }
            });

            // ---------- nome do arquivo escolhido ----------
            const campoArquivo = document.getElementById("p7");
            const nomeArquivo = document.getElementById("p7-nome");
            campoArquivo.addEventListener("change", function () {
                nomeArquivo.textContent = campoArquivo.files.length
                    ? campoArquivo.files[0].name
                    : "Nenhum arquivo selecionado";
            });

            // ---------- correção ----------
            function corrigir(nome, info) {
                if (info.tipo === "radio") {
                    const marcado = form.querySelector(`input[name="${nome}"]:checked`);
                    const suaResposta = marcado ? marcado.labels[0].textContent : "Não respondida";
                    return { correta: !!marcado && marcado.value === info.valor, sua: suaResposta, certa: info.valor };
                }
                if (info.tipo === "checkbox") {
                    const marcados = Array.from(form.querySelectorAll(`input[name="${nome}"]:checked`)).map(i => i.value);
                    const igual = marcados.length === info.valor.length && info.valor.every(v => marcados.includes(v));
                    return { correta: igual, sua: marcados.length ? marcados.join(", ") : "Não respondida", certa: info.valor.join(", ") };
                }
                if (info.tipo === "select") {
                    const campo = form.querySelector(`[name="${nome}"]`);
                    const texto = campo.selectedOptions[0] ? campo.selectedOptions[0].textContent : "Não respondida";
                    return { correta: campo.value === info.valor, sua: texto, certa: "Rio de Janeiro" };
                }
                if (info.tipo === "data") {
                    const campo = form.querySelector(`[name="${nome}"]`);
                    return { correta: campo.value === info.valor, sua: campo.value ? formatarData(campo.value) : "Não respondida", certa: formatarData(info.valor) };
                }
                if (info.tipo === "preenchido") {
                    const campo = form.querySelector(`[name="${nome}"]`);
                    return { correta: campo.value.trim().length > 0, sua: campo.value ? "•".repeat(campo.value.length) : "Não respondida", certa: "Qualquer senha temática preenchida" };
                }
                if (info.tipo === "arquivo") {
                    const arquivos = form.querySelector(`#p7`).files;
                    return { correta: arquivos.length > 0, sua: arquivos.length ? arquivos[0].name : "Não respondida", certa: "Qualquer arquivo anexado" };
                }
                // texto
                const campo = form.querySelector(`[name="${nome}"]`);
                const valor = campo.value.trim();
                return { correta: !!valor && normalizar(valor).includes(normalizar(info.valor)), sua: valor || "Não respondida", certa: info.valor };
            }

            function formatarData(iso) {
                if (!iso) return "";
                const [ano, mes, dia] = iso.split("-");
                return `${dia}/${mes}/${ano}`;
            }

            function fraseParaAcertos(n) {
                if (n <= 2) return "Tá mal!";
                if (n <= 5) return "Tá mediano!";
                if (n <= 8) return "Mandou bem!";
                return "Sabe muitooooo!";
            }

            form.addEventListener("submit", function (e) {
                e.preventDefault();

                let acertos = 0;
                const itens = [];

                Object.keys(gabarito).forEach((nome) => {
                    const r = corrigir(nome, gabarito[nome]);
                    if (r.correta) acertos++;
                    itens.push({ nome, rotulo: rotulos[nome], ...r });
                });

                document.getElementById("placar-numero").textContent = acertos;
                document.getElementById("resultado-frase").textContent = fraseParaAcertos(acertos);

                // realça a linha correspondente na tabela
                document.querySelectorAll("#tabela-pontos tbody tr").forEach((tr) => {
                    const min = Number(tr.dataset.min);
                    const max = Number(tr.dataset.max);
                    tr.dataset.ativa = (acertos >= min && acertos <= max) ? "true" : "false";
                });

                const revisao = document.getElementById("revisao");
                revisao.innerHTML = "<h2>Revisão das respostas</h2>" + itens.map((item, i) => `
                    <div class="revisao-item">
                        <span class="revisao-icone ${item.correta ? "certo" : "errado"}">${item.correta ? "✓" : "✗"}</span>
                        <div class="revisao-texto">
                            <strong>${i + 1}. ${item.rotulo}</strong>
                            <p>Sua resposta: <span class="${item.correta ? "" : "sua-resposta"}">${escapeHtml(item.sua)}</span></p>
                            ${item.correta ? "" : `<p>Resposta correta: <span class="resposta-certa">${escapeHtml(item.certa)}</span></p>`}
                        </div>
                    </div>
                `).join("");

                const resultado = document.getElementById("resultado");
                resultado.classList.add("visivel");
                resultado.scrollIntoView({ behavior: "smooth", block: "start" });
            });

            function escapeHtml(str) {
                const div = document.createElement("div");
                div.textContent = str;
                return div.innerHTML;
            }
        })();
