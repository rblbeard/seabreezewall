(() => {
	const INDEX_URL = "/search-index.json";
	const DEFAULT_API_URL = ""; // Set to deployed Cloudflare Worker URL once live

	// Pre-recorded HeyGen avatar briefings for top homeowner questions
	const TOPIC_VIDEOS = {
		prr1630: {
			ready: true,
			src: "/assets/videos/prr-1630-breaking-update.mp4",
			poster: "/assets/images/prr-1630-video-poster.jpg",
			title: "PRR #1630, Dec 15 Plan Viewing & Official FHWA-NHI-14-007 / Caltrans Fact-Check",
			summary: "Dec 15 in-person City plan viewing (GSI #244209CA01) confirmed zero shotcrete drawn (50% of 2-ft panel rows un-nailed) and 40mm Titan hollow bars in 1,005 Ω-cm corrosive soil — where FHWA-NHI-14-007 Tables 7.1–7.3 (>3,000 Ω-cm non-aggressive) & Sec. 10.4.3 state hollow bars are 'not recommended,' Sec. 6.9.1 excludes hydrostatic pressure, and GeoKinetics' own May 7, 2024 photos (Doc #29) show extruded foam & two wet 4-inch subdrains.",
			link: "/fhwa-fact-check/",
			linkLabel: "Read Full FHWA-NHI-14-007 & Caltrans Fact-Check + Doc #30 PDF →",
			keywords: ["prr", "1630", "plan check", "vca", "shotcrete", "proof", "gk-1", "boring", "corrosive", "1005", "1,005", "sheet 1", "buttress", "geokinetics", "dec 7", "dec 15", "dec 16", "objection", "titan", "hollow", "fhwa", "nhi-14-007", "caltrans", "50 year", "50-year", "75 year", "lifespan", "hydrostatic", "precast", "table 7.2", "10.4.3", "subdrain", "subdrains", "510", "565", "gsi", "244209ca01", "pothol", "potholing", "pothole", "daylight", "hydro-vac", "hydrovac", "item q", "4216", "avongard"],
		},
		cost: {
			ready: true,
			src: "/assets/videos/qa-01-cost.mp4",
			title: "How much has been spent — and what is the HOA's Nov. 30 financial health?",
			summary: "Ledger-verified $621,397 spent since Jan. 2024 (incl. $8,705 in Nov. 2026), $1,073,414 total reserve cash with 3 negative reserve lines (-$558,960), a $264,406 CD maturing Dec. 18, plus Regent's $1.5M estimate financed 10–15 yrs = $2.8M–$3.5M+ total.",
			link: "/#financial-health",
			linkLabel: "Read Nov. 30 Financial Health Snapshot & Cost Calculator →",
			keywords: ["cost", "spent", "million", "612", "621", "748", "756", "loan", "interest", "debt", "assessment", "budget", "financial", "health", "balance sheet", "nov 30", "november", "cd", "264,406", "541,096", "1,073,414"],
		},
		cancel: {
			ready: true,
			src: "/assets/videos/qa-02-cancel.mp4",
			title: "Can the HOA cancel the $1,005,150 contract for $0?",
			summary: "Page 8 (Item b) lets the HOA walk away for $0 if the project doesn't proceed more than 14 days before an agreed start date.",
			link: "/#film",
			linkLabel: "Read the contract summary →",
			keywords: ["cancel", "walk", "walkaway", "item b", "item n", "penalty", "contract", "terminate", "warranty"],
		},
		engineers: {
			ready: true,
			src: "/assets/videos/qa-03-engineers.mp4",
			title: "What did engineers warn about drilling, vibration & foam?",
			summary: "Zimprich (1/23/2024) and Soil Pacific (2/15/2024) warned against drilling/vibrating the distressed wall; ALC (3/4/2024) flagged foam-clogged drains.",
			link: "/downloads/Zimprich-Engineering-Letter-2024-01-23.pdf",
			linkLabel: "Open Zimprich Jan 23, 2024 Letter →",
			keywords: ["drill", "vibrat", "shake", "foam", "drain", "clog", "zimprich", "soil pacific", "alc", "engineer"],
		},
		hilfiker: {
			ready: true,
			src: "/assets/videos/qa-04-hilfiker.mp4",
			title: "What did Harold Hilfiker warn in 2011 (forwarded to the Board in 2023)?",
			summary: "The wall's own president warned compacted fill is required in front of the footings (at least 10% of wall height) and urged pumping concrete before panels move.",
			link: "/downloads/Harold-Hilfiker-Warning-Email-2011-01-17-Forwarded-2023-07-04.pdf",
			linkLabel: "Open Harold Hilfiker 2011 Warning →",
			keywords: ["harold", "2011", "footing", "sandbag", "manufacturer", "15 year", "2023"],
		},
		funding: {
			ready: true,
			src: "/assets/videos/qa-05-funding.mp4",
			title: "MRCA Status & Public Conservation Funding Background (Updated Dec 15)",
			summary: "On Dec 4, 2026 MRCA staff issued a redacted public Letter of Non-Objection supporting soil nails over canyon fill/soldier piles while confirming no access license is executed yet (Condition 26 unmet; zero MRCA Board items on Nov 4 or Dec 9; Coastal Dec 14 PRA also shows 3:1 ESHA mitigation, 0.422 ac wetlands & unsigned Condition 1 form; Dec 15 City plan viewing also confirmed zero shotcrete drawn & Plan Check #2 still Not Started after 33 days). See /funding/ and Docs #27–#29.",
			link: "/funding/",
			linkLabel: "Read the Dec 15 MRCA Update & Funding Background →",
			keywords: ["mrca", "prop 4", "grant", "funding", "backfill", "berm", "buttress", "conservancy", "government", "94020", "condition 26", "non-objection"],
		},
	};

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

	const matchTopicVideo = (query, forcedTopic) => {
		if (forcedTopic && TOPIC_VIDEOS[forcedTopic]?.ready) {
			return TOPIC_VIDEOS[forcedTopic];
		}
		const lower = query.toLowerCase();
		let best = null;
		let bestHits = 0;
		for (const cfg of Object.values(TOPIC_VIDEOS)) {
			if (!cfg.ready) continue;
			const hits = cfg.keywords.filter((k) => lower.includes(k)).length;
			if (hits > bestHits) {
				bestHits = hits;
				best = cfg;
			}
		}
		return bestHits >= 1 ? best : null;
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
		const videoBox = document.getElementById("ask-video-box");
		const videoEl = document.getElementById("ask-video");
		const videoTitle = document.getElementById("ask-video-title");
		const videoSummary = document.getElementById("ask-video-summary");
		const videoLink = document.getElementById("ask-video-link");
		const aiBox = document.getElementById("ask-ai-box");
		const aiBody = document.getElementById("ask-ai-body");
		const speakBtn = document.getElementById("ask-speak-btn");
		const audioEl = document.getElementById("ask-audio");
		const resultsEl = document.getElementById("ask-results");
		const chips = Array.from(document.querySelectorAll(".ask-chip"));

		if (!form || !input || !resultsEl) return;

		const apiUrl = (form.dataset.apiUrl || DEFAULT_API_URL || "").trim();
		const speakUrl = apiUrl ? apiUrl.replace(/\/api\/ask\/?$/, "/api/speak") : "";
		let indexPromise = null;
		let lastAnswerText = "";
		let lastSpeakToken = "";
		let lastAudioUrl = "";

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
					'<div class="ask-empty">No matching passages found in the 31 documents. Try shorter terms like <strong>FHWA</strong>, <strong>Caltrans</strong>, <strong>potholing</strong>, <strong>50-year</strong>, <strong>hydrostatic</strong>, <strong>shotcrete</strong>, <strong>Titan</strong>, <strong>1,005</strong>, <strong>subdrains</strong>, <strong>TESSA</strong>, <strong>umbrella</strong>, <strong>D&amp;O</strong>, <strong>856,887</strong>, or <strong>two-thirds</strong>.</div>';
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

		const showTopicVideo = (topicCfg, autoplay = false) => {
			if (!videoBox || !videoEl) return;
			if (!topicCfg) {
				videoEl.pause();
				videoBox.hidden = true;
				return;
			}
			const changed = videoEl.getAttribute("src") !== topicCfg.src;
			videoEl.poster = topicCfg.poster || "/assets/images/randy-video-poster.jpg";
			if (changed) {
				videoEl.src = topicCfg.src;
				videoEl.load();
			}
			videoTitle.textContent = topicCfg.title;
			videoSummary.textContent = topicCfg.summary;
			videoLink.href = topicCfg.link;
			videoLink.textContent = topicCfg.linkLabel;
			videoBox.hidden = false;
			if (autoplay) {
				videoEl.currentTime = 0;
				videoEl.play().catch(() => {});
			}
		};

		const runQuery = async (rawQuery, forcedTopic = "") => {
			const query = rawQuery.trim();
			if (query.length < 2) return;

			btn.disabled = true;
			statusEl.textContent = "Searching all 31 documents…";
			aiBox.hidden = true;
			lastAnswerText = "";
			lastSpeakToken = "";
			if (lastAudioUrl) {
				URL.revokeObjectURL(lastAudioUrl);
				lastAudioUrl = "";
			}
			if (audioEl) {
				audioEl.pause();
				audioEl.removeAttribute("src");
				audioEl.hidden = true;
			}
			if (speakBtn) speakBtn.hidden = true;
			resultsEl.innerHTML = "";

			const topicVideo = matchTopicVideo(query, forcedTopic);
			showTopicVideo(topicVideo, Boolean(forcedTopic));

			const idx = await getIndex();
			const matches = searchChunks(idx.chunks || [], query, 6);
			renderMatches(matches, query);

			if (!apiUrl) {
				statusEl.textContent = matches.length
					? `Found ${matches.length} matching passage${matches.length === 1 ? "" : "s"} across the 31 posted records.`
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
					lastAnswerText = data.answer;
					lastSpeakToken = data.speakToken || "";
					aiBody.innerHTML = `<p>${formatAnswerHtml(data.answer)}</p>`;
					aiBox.hidden = false;
					if (speakBtn && speakUrl && data.voiceEnabled !== false && lastSpeakToken) {
						speakBtn.hidden = false;
						speakBtn.disabled = false;
						speakBtn.textContent = "▶ Listen in Randy's Voice";
					}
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

		if (speakBtn && audioEl) {
			speakBtn.addEventListener("click", async () => {
				if (!speakUrl || !lastAnswerText || !lastSpeakToken) return;
				if (lastAudioUrl) {
					audioEl.currentTime = 0;
					audioEl.hidden = false;
					await audioEl.play().catch(() => {});
					return;
				}
				speakBtn.disabled = true;
				speakBtn.textContent = "Loading voice…";
				try {
					const res = await fetch(speakUrl, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ text: lastAnswerText, token: lastSpeakToken }),
					});
					if (!res.ok) throw new Error("Speak unavailable");
					const blob = await res.blob();
					lastAudioUrl = URL.createObjectURL(blob);
					audioEl.src = lastAudioUrl;
					audioEl.hidden = false;
					await audioEl.play();
					speakBtn.textContent = "▶ Replay Voice";
				} catch {
					speakBtn.textContent = "Voice unavailable right now";
				} finally {
					speakBtn.disabled = false;
				}
			});
		}

		chips.forEach((chip) => {
			chip.addEventListener("click", () => {
				chips.forEach((c) => c.classList.remove("is-active"));
				chip.classList.add("is-active");
				const q = chip.dataset.q || chip.textContent || "";
				input.value = q;
				runQuery(q, chip.dataset.topic || "");
			});
		});

		form.addEventListener("submit", (e) => {
			e.preventDefault();
			chips.forEach((c) => c.classList.remove("is-active"));
			runQuery(input.value);
		});

		input.addEventListener("focus", () => getIndex(), { once: true });
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
