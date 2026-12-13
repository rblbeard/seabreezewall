(() => {
	const HOMES = 92;
	const SPENT_SINCE_2024 = 612692;
	const RATE = 0.08;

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

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", () => {
			initCalculator();
			initCopyShare();
		});
	} else {
		initCalculator();
		initCopyShare();
	}
})();
