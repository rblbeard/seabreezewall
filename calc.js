(() => {
	const HOMES = 92;
	const SPENT_SINCE_2024 = 621397;
	const RATE = 0.08;

	const QUICK_CLIPS = {
		cost: {
			title: "How much has been spent — and what is the real total cost?",
			summary: "Ledger-verified $621,397 already spent since Jan. 2024 (incl. $8,705 in Nov. 2026), plus Regent's $1.5M estimate financed 10–15 years (~$2.8M–$3.5M total, or ~$30k–$38k/home).",
			src: "assets/videos/qa-01-cost.mp4",
			link: "#action-hub",
			linkLabel: "Open Per-Home Cost Calculator →"
		},
		engineers: {
			title: "What did engineers warn about drilling, vibration & prior foam?",
			summary: "Zimprich (Jan. 23, 2024) and Soil Pacific (Feb. 15, 2024) warned against vibrating the distressed wall; ALC (Mar. 4, 2024) flagged foam-clogged drains.",
			src: "assets/videos/qa-03-engineers.mp4",
			link: "downloads/Zimprich-Engineering-Letter-2024-01-23.pdf",
			linkLabel: "Open Zimprich Jan. 23, 2024 Letter →"
		},
		prr1630: {
			title: "City Plan Check #1 Corrections & the Dec. 2025 2:1 Earth Buttress Sheet 1",
			summary: "Costa Mesa's VCA Plan Check #1 returned structural/geotechnical corrections on 4 sheets (BPCF-26-0077 remains In Review), while Dec. 2025 Sheet 1 mapped a permanent 2:1 earth buttress.",
			src: "assets/videos/prr-1630-breaking-update.mp4",
			link: "downloads/Costa-Mesa-PRR-1630-Breaking-Findings-Brief-2026-12-07.pdf",
			linkLabel: "Open 2-Page PRR #1630 Brief →"
		},
		cancel: {
			title: "Can the HOA cancel the $1,005,150 contract for $0?",
			summary: "Contract Item b allows the Association to walk away for $0 more than 14 days before an agreed start date — preserving time for an independent peer review.",
			src: "assets/videos/qa-02-cancel.mp4",
			link: "downloads/Seabreeze-Wed-Dec16-Open-Forum-Questions-2026-12-14.pdf",
			linkLabel: "Open 1-Page Wednesday Question Card →"
		}
	};

	const fmtMoney = (n) => "$" + Math.round(n).toLocaleString("en-US");
	const fmtMillions = (n) => "$" + (n / 1_000_000).toFixed(2) + "M";

	const computeScenario = ({ termYears, includeOverrun }) => {
		const principal = includeOverrun ? 1_800_000 : 1_500_000;
		const spentPerHome = SPENT_SINCE_2024 / HOMES;

		if (termYears === 0) {
			const newPerHome = principal / HOMES;
			return {
				monthlyPerHome: null,
				monthlyLabel: fmtMoney(newPerHome) + " lump sum",
				monthlySub: "One-time special assessment per home (no loan)",
				totalPerHome: fmtMoney(newPerHome + spentPerHome),
				totalHoa: fmtMillions(principal + SPENT_SINCE_2024),
				interestTotal: "$0",
				principalLabel: fmtMillions(principal)
			};
		}

		const r = RATE / 12;
		const n = termYears * 12;
		const monthlyHoa = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
		const totalRepaid = monthlyHoa * n;
		const monthlyPerHome = monthlyHoa / HOMES;
		const totalPerHome = (totalRepaid + SPENT_SINCE_2024) / HOMES;

		return {
			monthlyPerHome,
			monthlyLabel: "+" + fmtMoney(monthlyPerHome) + " / mo",
			monthlySub: "Estimated added dues per home for " + termYears + " years (at 8% APR)",
			totalPerHome: fmtMoney(totalPerHome),
			totalHoa: fmtMillions(totalRepaid + SPENT_SINCE_2024),
			interestTotal: fmtMoney(totalRepaid - principal),
			principalLabel: fmtMillions(principal)
		};
	};

	const initCalculator = () => {
		const root = document.getElementById("wall-calc");
		if (!root) return;

		let state = { termYears: 10, includeOverrun: false };

		const elMonthly = document.getElementById("calc-monthly");
		const elMonthlySub = document.getElementById("calc-monthly-sub");
		const elPerHome = document.getElementById("calc-per-home");
		const elTotalHoa = document.getElementById("calc-total-hoa");
		const elInterest = document.getElementById("calc-interest");
		const termBtns = [...root.querySelectorAll("[data-calc-term]")];
		const overrunToggle = document.getElementById("calc-overrun");

		const render = () => {
			const res = computeScenario(state);
			if (elMonthly) elMonthly.textContent = res.monthlyLabel;
			if (elMonthlySub) elMonthlySub.textContent = res.monthlySub;
			if (elPerHome) elPerHome.textContent = res.totalPerHome;
			if (elTotalHoa) elTotalHoa.textContent = res.totalHoa;
			if (elInterest) elInterest.textContent = res.interestTotal;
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

		if (overrunToggle) {
			overrunToggle.addEventListener("change", () => {
				state = { ...state, includeOverrun: overrunToggle.checked };
				render();
			});
		}

		render();
	};

	const initCopyShare = () => {
		const btn = document.getElementById("copy-site-link");
		if (!btn) return;
		btn.addEventListener("click", async () => {
			const url = "https://seabreezewall.org";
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

	// Dynamically build mailto URI at click time so Cloudflare Email Obfuscation never rewrites the button
	const initEmailShare = () => {
		const btn = document.getElementById("email-neighbor-btn");
		if (!btn) return;
		btn.addEventListener("click", () => {
			const subject = encodeURIComponent("Before Wednesday's 6 PM Seabreeze Wall Board Meeting");
			const body = encodeURIComponent(
				"Hi Neighbor,\n\n" +
				"Wednesday, Dec 16 at 6:00 PM (Greenleaf Park Clubhouse, 1750 Whittier Ave) is the HOA Board meeting on the Hilfiker retaining wall, with the Association's engineers, contractor, and attorney expected to attend.\n\n" +
				"You can see the per-home cost calculator, the Board's Dec 11 FAQ side-by-side with the records, and a printable 1-page list of questions for Wednesday here:\n" +
				"https://seabreezewall.org/#action-hub\n"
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

	const boot = () => {
		initCalculator();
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
