(() => {
	const HOMES = 92;
	const SPENT_SINCE_2024 = 621397;
	const PRIOR_ASSESSMENT_CASH = 300000;
	const BASE_BALLOT_LOAN = 1400000;
	const MONITORING_AND_EXCLUSIONS = 435000; // $400k 60-mo Preserve monitoring (Dec. 16 VIII.H) + ~$35k est. excluded potholing/locating

	const QUICK_CLIPS = {
		cost: {
			title: "How much has been spent — and what is the real total cost?",
			summary: "Ledger-verified $621,397 already spent since Jan. 2024 (incl. $8,705 in Nov. 2026), plus the Dec. 17 ballot's $1.4M loan (no stated cap on rate, term, or monthly payment) & $300k assessment cash (Board-approved $1.7M project budget before multi-year loan interest, potential overruns, and contract exclusions).",
			src: "",
			link: "#wall-calc",
			linkLabel: "Open Ballot Loan Rate Calculator →"
		},
		engineers: {
			title: "What did engineers warn about drilling, vibration & prior foam?",
			summary: "Zimprich (Jan. 23, 2024) and Soil Pacific (Feb. 15, 2024) warned against vibrating the distressed wall; ALC (Mar. 4, 2024) flagged foam-clogged drains.",
			src: "",
			link: "downloads/Zimprich-Engineering-Letter-2024-01-23.pdf",
			linkLabel: "Open Zimprich Jan. 23, 2024 Letter →"
		},
		prr1630: {
			title: "City Plan Check #1 Corrections & the 2:1 Earth Buttress Plans",
			summary: "Costa Mesa's VCA Plan Check #1 issued first-round corrections on 4 sheets (Dec. 23 HOA disclosures report Dec. 18 responses adding localized shotcrete), while DRC Engineering (May 27, 2026) & GeoKinetics studied a 2:1 earth buttress alternative (disfavored in MRCA's Dec. 4 letter).",
			src: "",
			link: "/funding/",
			linkLabel: "Open MRCA & 4,867 CY County Maps Report →"
		},
		cancel: {
			title: "What does Proposal Item b say about pre-mobilization cancellation?",
			summary: "Proposal Item b provides conditional pre-mobilization cancellation terms more than 14 days before an agreed start date (to be read alongside Appendix 2 delay/termination provisions).",
			src: "",
			link: "#dec23-qa-check",
			linkLabel: "Read Updated Dec. 26 Q&A Check →"
		}
	};

	const fmtMoney = (n) => "$" + Math.round(n).toLocaleString("en-US");
	const fmtMillions = (n) => "$" + (n / 1_000_000).toFixed(2) + "M";

	const computeScenario = ({ termYears, aprPct, includeOverrun }) => {
		const loanPrincipal = BASE_BALLOT_LOAN + (includeOverrun ? MONITORING_AND_EXCLUSIONS : 0);
		const alreadyCommitted = SPENT_SINCE_2024 + PRIOR_ASSESSMENT_CASH;

		if (termYears === 0) {
			const cashPerHome = loanPrincipal / HOMES;
			const allInHoa = loanPrincipal + alreadyCommitted;
			return {
				monthlyLabel: fmtMoney(cashPerHome) + " lump sum",
				monthlySub: "Immediate cash assessment per home (instead of " + fmtMillions(loanPrincipal) + " loan)",
				totalPerHome: fmtMoney(allInHoa / HOMES),
				totalHoa: fmtMillions(allInHoa),
				interestTotal: "$0",
			};
		}

		const r = (aprPct / 100) / 12;
		const n = termYears * 12;
		const monthlyHoa = (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
		const totalLoanRepaid = monthlyHoa * n;
		const monthlyPerHome = monthlyHoa / HOMES;
		const allInHoa = totalLoanRepaid + alreadyCommitted;

		return {
			monthlyLabel: "+" + fmtMoney(monthlyPerHome) + " / mo",
			monthlySub: `Added monthly loan charge per home for ${termYears} yrs at ${aprPct.toFixed(1)}% APR (on top of $330/mo dues)`,
			totalPerHome: fmtMoney(allInHoa / HOMES),
			totalHoa: fmtMillions(allInHoa),
			interestTotal: fmtMoney(totalLoanRepaid - loanPrincipal),
		};
	};

	const initCalculator = () => {
		const root = document.getElementById("wall-calc");
		if (!root) return;

		let state = { termYears: 10, aprPct: 8.5, includeOverrun: false };

		const elMonthly = document.getElementById("calc-monthly");
		const elMonthlySub = document.getElementById("calc-monthly-sub");
		const elPerHome = document.getElementById("calc-per-home");
		const elTotalHoa = document.getElementById("calc-total-hoa");
		const elInterest = document.getElementById("calc-interest");
		const elRateVal = document.getElementById("calc-rate-val");
		const rateSlider = document.getElementById("calc-rate-slider");
		const termBtns = [...root.querySelectorAll("[data-calc-term]")];
		const overrunToggle = document.getElementById("calc-overrun");

		const render = () => {
			const res = computeScenario(state);
			if (elMonthly) elMonthly.textContent = res.monthlyLabel;
			if (elMonthlySub) elMonthlySub.textContent = res.monthlySub;
			if (elPerHome) elPerHome.textContent = res.totalPerHome;
			if (elTotalHoa) elTotalHoa.textContent = res.totalHoa;
			if (elInterest) elInterest.textContent = res.interestTotal;
			if (elRateVal) elRateVal.textContent = state.aprPct.toFixed(1) + "% APR";
			if (rateSlider) rateSlider.disabled = state.termYears === 0;
			termBtns.forEach((b) => {
				const active = Number(b.dataset.calcTerm) === state.termYears;
				b.classList.toggle("is-active", active);
				b.setAttribute("aria-pressed", String(active));
			});
		};

		termBtns.forEach((btn) => {
			btn.addEventListener("click", () => {
				state = { ...state, termYears: Number(btn.dataset.calcTerm) };
				render();
			});
		});

		if (rateSlider) {
			rateSlider.addEventListener("input", () => {
				state = { ...state, aprPct: Number(rateSlider.value) };
				render();
			});
		}

		if (overrunToggle) {
			overrunToggle.addEventListener("change", () => {
				state = { ...state, includeOverrun: overrunToggle.checked };
				render();
			});
		}

		render();
	};

	const initDocFilters = () => {
		const bar = document.getElementById("doc-filter-bar");
		const vault = document.getElementById("doc-vault-sections");
		const topGrid = document.getElementById("doc-top-must-reads");
		if (!bar || !vault) return;

		const btns = [...bar.querySelectorAll("[data-doc-filter]")];
		const sections = [...vault.querySelectorAll(".cat-section")];

		const applyFilter = (mode) => {
			btns.forEach((b) => {
				const active = b.dataset.docFilter === mode;
				b.classList.toggle("is-active", active);
				b.setAttribute("aria-pressed", String(active));
			});
			if (mode === "top") {
				if (topGrid) topGrid.hidden = false;
				sections.forEach((s) => { s.hidden = true; });
				return;
			}
			if (topGrid) topGrid.hidden = true;
			sections.forEach((s) => {
				if (mode === "all") {
					s.hidden = false;
				} else {
					const tags = (s.dataset.docGroup || "").split(/\s+/);
					s.hidden = !tags.includes(mode);
				}
			});
		};

		btns.forEach((btn) => {
			btn.addEventListener("click", () => applyFilter(btn.dataset.docFilter));
		});

		const checkHashReveal = () => {
			const h = (window.location.hash || "").slice(1);
			if (!h) return;
			const target = document.getElementById(h);
			if (!target) return;
			const parentSec = target.closest("#doc-vault-sections .cat-section");
			if (parentSec && parentSec.hidden) {
				applyFilter("all");
				setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
			}
		};

		applyFilter("top");
		checkHashReveal();
		window.addEventListener("hashchange", checkHashReveal);
	};

	const initCopyShare = () => {
		const btn = document.getElementById("copy-site-link");
		if (!btn) return;
		btn.addEventListener("click", async () => {
			const url = "https://seabreezewall.org/watch/?play=1";
			try {
				await navigator.clipboard.writeText(url);
				const prev = btn.textContent;
				btn.textContent = "✓ Link copied!";
				setTimeout(() => { btn.textContent = prev; }, 2200);
			} catch (_) {
				window.prompt("Copy and share this link:", url);
			}
		});
	};

	const initEmailShare = () => {
		const btn = document.getElementById("email-neighbor-btn");
		if (!btn) return;
		btn.addEventListener("click", () => {
			const subject = encodeURIComponent("Before You Mail Your HOA Loan Ballot — Updated Dec. 26 Public-Records Check");
			const body = encodeURIComponent(
				"Hi Neighbor,\n\n" +
				"Before marking the December 17 HOA Loan Authorization Ballot (irrevocable once received; counted Wednesday, Jan. 20, 2027 at 6:00 PM), please review the updated December 26 public-records briefing:\n" +
				"https://seabreezewall.org/#dec23-qa-check\n\n" +
				"Official Orange County GIS and MP26-0161 grading maps show why, in our analysis, the winter canyon schedule does not appear achievable, zero local permits are issued across 3 jurisdictions (Newport Beach APN 114-170-50, Unincorporated Orange County GRD26-0155, and Costa Mesa BPCF-26-0077), and 100% of DRC Engineering's conceptual 4,867 CY 2:1 earth buttress sits on MRCA's 387-acre Randall Preserve — where returning 31+ NO ballots defeats an open-rate loan ballot (with no stated cap on interest rate, term, or monthly payment) while we seek capped financing or phased draw accommodations.\n"
			);
			const scheme = ["m", "a", "i", "l", "t", "o", ":"].join("");
			window.location.href = `${scheme}?subject=${subject}&body=${body}`;
		});
	};

	const initQuickClips = () => {
		const strip = document.getElementById("quick-clips");
		const drawer = document.getElementById("quick-clip-drawer");
		const video = document.getElementById("quick-clip-video");
		const titleEl = document.getElementById("quick-clip-title");
		const summaryEl = document.getElementById("quick-clip-summary");
		const linkEl = document.getElementById("quick-clip-link");
		const closeBtn = document.getElementById("quick-clip-close");
		if (!strip || !drawer || !video) return;

		const pills = [...strip.querySelectorAll("[data-clip]")];
		let activeKey = null;

		const closeDrawer = () => {
			video.pause();
			video.removeAttribute("src");
			video.load();
			drawer.hidden = true;
			activeKey = null;
			pills.forEach((p) => {
				p.classList.remove("is-active");
				p.setAttribute("aria-expanded", "false");
			});
		};

		const openClip = (key) => {
			const clip = QUICK_CLIPS[key];
			if (!clip) return;
			if (activeKey === key && !drawer.hidden) {
				closeDrawer();
				return;
			}
			activeKey = key;
			if (titleEl) titleEl.textContent = clip.title;
			if (summaryEl) summaryEl.textContent = clip.summary;
			if (linkEl) {
				linkEl.setAttribute("href", clip.link);
				linkEl.textContent = clip.linkLabel;
				if (clip.link.endsWith(".pdf")) {
					linkEl.setAttribute("target", "_blank");
					linkEl.setAttribute("rel", "noopener noreferrer");
				} else {
					linkEl.removeAttribute("target");
					linkEl.removeAttribute("rel");
				}
			}
			video.src = clip.src;
			drawer.hidden = false;
			pills.forEach((p) => {
				const isCurrent = p.dataset.clip === key;
				p.classList.toggle("is-active", isCurrent);
				p.setAttribute("aria-expanded", String(isCurrent));
			});
			video.play().catch(() => {});
			drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
		};

		pills.forEach((pill) => {
			pill.addEventListener("click", () => openClip(pill.dataset.clip));
		});

		if (closeBtn) {
			closeBtn.addEventListener("click", closeDrawer);
		}
	};

	const initNavDropdown = () => {
		const dropdowns = [...document.querySelectorAll("details.nav-more")];
		if (!dropdowns.length) return;
		document.addEventListener("click", (e) => {
			dropdowns.forEach((d) => {
				if (d.open && !d.contains(e.target)) {
					d.open = false;
				}
			});
		});
		dropdowns.forEach((d) => {
			d.querySelectorAll("a").forEach((a) => {
				a.addEventListener("click", () => { d.open = false; });
			});
		});
	};

	const initHomeHeroPlayerAndCheckin = () => {
		const ifr = document.getElementById("priority-no-vote-video");
		const playBtn = document.getElementById("home-play-film-btn");
		const postBox = document.getElementById("home-post-film-box");
		let startedInPlace = false;

		const sendVimeo = (method, value) => {
			if (!ifr || !ifr.contentWindow) return;
			const payload = value === undefined ? { method } : { method, value };
			ifr.contentWindow.postMessage(JSON.stringify(payload), "*");
		};

		if (playBtn && ifr) {
			playBtn.addEventListener("click", () => {
				if (!startedInPlace) {
					sendVimeo("setMuted", false);
					sendVimeo("setVolume", 1);
					sendVimeo("play");
					startedInPlace = true;
					playBtn.textContent = "🎬 Playing Above — Or Open Fullscreen 16:9 / 9:16 Theater →";
				} else {
					window.location.href = "/watch/?play=1&src=home_cta";
				}
			});
		}

		window.addEventListener("message", (e) => {
			return;
			let data = e.data;
			if (typeof data === "string") {
				try { data = JSON.parse(data); } catch (_) { return; }
			}
			if (!data || typeof data !== "object") return;
			if (data.event === "ready") {
				sendVimeo("addEventListener", "finish");
				sendVimeo("addEventListener", "play");
			} else if (data.event === "play" && playBtn && !startedInPlace) {
				startedInPlace = true;
				playBtn.textContent = "🎬 Playing Above — Or Open Fullscreen 16:9 / 9:16 Theater →";
			} else if (data.event === "finish" && postBox) {
				postBox.hidden = false;
			}
		});

		document.querySelectorAll(".neighbor-checkin-btn").forEach((btn) => {
			btn.addEventListener("click", () => {
				const toAddr = ["rb", "@", "varx1.com"].join("");
				const subject = encodeURIComponent("Confidential Neighbor Check-In — Dec. 17 HOA Loan Ballot");
				const body = encodeURIComponent(
					"Hi Randy,\n\n" +
					"Checking in privately regarding the Dec. 17 HOA Loan Authorization Ballot:\n\n" +
					"[X] Count our household as voting NO on the $1.4M loan ballot (no stated cap on rate/term/payment)\n" +
					"[X] Keep me updated on the cooperative MRCA public Preserve partnership\n\n" +
					"My street / optional question or comment:\n"
				);
				const scheme = ["m", "a", "i", "l", "t", "o", ":"].join("");
				window.location.href = `${scheme}${toAddr}?subject=${subject}&body=${body}`;
			});
		});
	};

	const boot = () => {
		initNavDropdown();
		initHomeHeroPlayerAndCheckin();
		initCalculator();
		initDocFilters();
		initCopyShare();
		initEmailShare();
		initQuickClips();
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", boot);
	} else {
		boot();
	}
})();
