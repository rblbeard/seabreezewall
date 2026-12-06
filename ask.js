(() => {
	const INDEX_URL = "/search-index.json";
	const DEFAULT_API_URL = ""; // Set to deployed Cloudflare Worker URL once live

	const STOP_WORDS = new Set([
		"the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
		"have", "has", "had", "not", "but", "what", "when", "where", "which", "who",
		"how", "why", "can", "could", "would", "should", "will", "about", "into",
		"they", "them", "their", "our", "your", "you", "does", "did", "been", "being",
		"more", "than", "then", "also", "just", "over", "under", "after", "before",
	]);

	const stem = (word) => {
		if (word.length <= 4) return word;
		return word.replace(/(ation|ition|ing|ied|ies|ed|es|s)$/, "") || word;
	};

	const tokenize = (text) =>
		text
			.toLowerCase()
			.replace(/[^a-z0-9$%.-]+/g, " ")
			.split(/\s+/)
			.filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
			.map(stem);

	const escapeHtml = (str) =>
		String(str)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");

	const highlightSnippet = (text, rawQuery) => {
		const tokens = Array.from(
			new Set(
				rawQuery
					.toLowerCase()
					.replace(/[^a-z0-9$%.-]+/g, " ")
					.split(/\s+/)
					.filter((t) => t.length >= 3 && !STOP_WORDS.has(t)),
			),
		);
		const lower = text.toLowerCase();
		let anchor = 0;
		for (const tok of tokens) {
			const pos = lower.indexOf(stem(tok));
			if (pos >= 0) {
				anchor = Math.max(0, pos - 70);
				break;
			}
		}
		const slice = (anchor > 0 ? "…" : "") + text.slice(anchor, anchor + 310) + (anchor + 310 < text.length ? "…" : "");
		let html = escapeHtml(slice);
		for (const tok of tokens.slice(0, 6)) {
			const root = stem(tok).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
			if (root.length < 3) continue;
			html = html.replace(new RegExp(`(${root}[a-z0-9]*)`, "gi"), "<mark>$1</mark>");
		}
		return html;
	};

	const searchChunks = (chunks, query, limit = 6) => {
		const qLower = query.toLowerCase().trim();
		const qTokens = tokenize(query);
		if (!qTokens.length) return [];

		const scored = chunks
			.map((chunk) => {
				const hay = `${chunk.title} ${chunk.category} ${chunk.text}`.toLowerCase();
				let score = 0;
				let matched = 0;

				for (const tok of qTokens) {
					if (hay.includes(tok)) {
						matched += 1;
						const occ = hay.split(tok).length - 1;
						score += 3 + Math.min(occ, 4);
						if (chunk.title.toLowerCase().includes(tok)) {
							score += 4;
						}
					}
				}
				if (qLower.length >= 6 && hay.includes(qLower)) {
					score += 12;
				}
				if (chunk.id.startsWith("web-")) {
					score *= 1.15;
				}
				if (!matched) return null;
				return { chunk, score: score + matched * 2 };
			})
			.filter(Boolean)
			.sort((a, b) => b.score - a.score);

		const perDoc = new Map();
		const picked = [];
		for (const item of scored) {
			const key = item.chunk.url;
			const count = perDoc.get(key) || 0;
			if (count >= 2) continue;
			perDoc.set(key, count + 1);
			picked.push(item.chunk);
			if (picked.length >= limit) break;
		}
		return picked;
	};

	const formatAnswerHtml = (text) =>
		escapeHtml(text)
			.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
			.replace(/\n\n+/g, "</p><p>")
			.replace(/\n- /g, "<br>• ")
			.replace(/\n/g, "<br>");

	const init = () => {
		const form = document.getElementById("ask-form");
		const input = document.getElementById("ask-input");
		const btn = document.getElementById("ask-submit");
		const statusEl = document.getElementById("ask-status");
		const aiBox = document.getElementById("ask-ai-box");
		const aiBody = document.getElementById("ask-ai-body");
		const resultsEl = document.getElementById("ask-results");
		const chips = Array.from(document.querySelectorAll(".ask-chip"));

		if (!form || !input || !resultsEl) return;

		const apiUrl = (form.dataset.apiUrl || DEFAULT_API_URL || "").trim();
		let indexPromise = null;

		const getIndex = () => {
			if (!indexPromise) {
				indexPromise = fetch(INDEX_URL)
					.then((r) => {
						if (!r.ok) throw new Error("Index fetch failed");
						return r.json();
					})
					.catch(() => ({ chunks: [] }));
			}
			return indexPromise;
		};

		const renderMatches = (matches, query) => {
			if (!matches.length) {
				resultsEl.innerHTML =
					'<div class="ask-empty">No matching passages found in the 17 documents. Try shorter terms like <strong>soil nails</strong>, <strong>Item b</strong>, <strong>foam</strong>, <strong>$612,692</strong>, <strong>Hilfiker</strong>, or <strong>MRCA</strong>.</div>';
				return;
			}
			resultsEl.innerHTML = matches
				.map((m) => {
					const pageLabel = m.page ? `Page ${m.page}` : "Summary";
					const href = m.url.endsWith(".pdf") && m.page ? `${m.url}#page=${m.page}` : m.url;
					const extAttr = m.url.endsWith(".pdf") ? ' target="_blank" rel="noopener noreferrer"' : "";
					return `
						<article class="ask-hit">
							<div class="ask-hit-head">
								<div>
									<span class="ask-hit-cat">${escapeHtml(m.category)}</span>
									<h4>${escapeHtml(m.title)}</h4>
								</div>
								<a class="ask-hit-link" href="${escapeHtml(href)}"${extAttr}>Open (${pageLabel}) →</a>
							</div>
							<p class="ask-hit-snippet">${highlightSnippet(m.text, query)}</p>
						</article>
					`;
				})
				.join("");
		};

		const runQuery = async (rawQuery) => {
			const query = rawQuery.trim();
			if (query.length < 2) return;

			btn.disabled = true;
			statusEl.textContent = "Searching all 17 documents…";
			aiBox.hidden = true;
			resultsEl.innerHTML = "";

			const idx = await getIndex();
			const matches = searchChunks(idx.chunks || [], query, 6);
			renderMatches(matches, query);

			if (!apiUrl) {
				statusEl.textContent = matches.length
					? `Found ${matches.length} matching passage${matches.length === 1 ? "" : "s"} across the 17 posted records.`
					: "No exact keyword matches found.";
				btn.disabled = false;
				return;
			}

			statusEl.textContent = "Generating grounded summary from matching documents…";
			try {
				const res = await fetch(apiUrl, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ question: query }),
				});
				const data = await res.json();
				if (res.ok && data.answer) {
					aiBody.innerHTML = `<p>${formatAnswerHtml(data.answer)}</p>`;
					aiBox.hidden = false;
					statusEl.textContent = `Answer grounded strictly in the matching source excerpts below (${matches.length} passages).`;
				} else {
					statusEl.textContent = data.error || `Showing ${matches.length} direct document matches below.`;
				}
			} catch {
				statusEl.textContent = `Showing ${matches.length} direct document matches below.`;
			} finally {
				btn.disabled = false;
			}
		};

		form.addEventListener("submit", (e) => {
			e.preventDefault();
			runQuery(input.value);
		});

		chips.forEach((chip) => {
			chip.addEventListener("click", () => {
				const q = chip.dataset.q || chip.textContent || "";
				input.value = q;
				runQuery(q);
			});
		});

		// Pre-warm index quietly on focus
		input.addEventListener("focus", () => getIndex(), { once: true });
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
