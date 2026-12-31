/**
 * Stands in for the wiki on the recorded page. Runs in the browser, before any
 * of the page's own scripts: record.js inlines this one function and passes in
 * what it recorded, so the function cannot use anything defined outside itself.
 *
 * @param {{
 *   scripts: Record<string, string>,
 *   pages: { title: string }[],
 *   answers: [query: string, body: object][],
 * }} recording
 */
export function standIn({ scripts, pages, answers }) {
	// oxlint-disable-next-line unicorn/consistent-function-scoping -- see above
	const pathOf = (url) => {
		const { pathname, search } = new URL(url, location.href);

		return pathname + search;
	};

	// ResourceLoader adds its scripts one element at a time, so the recorded
	// file can be swapped in just before the browser asks for it.
	for (const method of ["appendChild", "insertBefore"]) {
		const original = Node.prototype[method];

		Node.prototype[method] = function (node, ...rest) {
			if (node instanceof HTMLScriptElement && node.src.includes("/load.php")) {
				const file = scripts[pathOf(node.src)];

				if (file) {
					node.src = file;
				} else {
					console.error(`Not in the recording: ${decodeURIComponent(node.src)}`);
				}
			}

			return original.call(this, node, ...rest);
		};
	}

	// oxlint-disable-next-line unicorn/consistent-function-scoping -- see above
	const json = (body) =>
			new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } }),
		originalFetch = window.fetch;

	window.fetch = (resource, init) => {
		const url = new URL(resource instanceof Request ? resource.url : resource, location.href);

		if (!url.pathname.includes("/rest.php/")) {
			return originalFetch(resource, init);
		}

		if (!url.pathname.endsWith("/search/title")) {
			console.error(`Not in the recording: ${url}`);
		}

		const query = (url.searchParams.get("q") ?? "").toLowerCase();

		return Promise.resolve(
			json({ pages: pages.filter(({ title }) => title.toLowerCase().includes(query)) }),
		);
	};

	/** The parameters that hold what the reader typed. */
	const TYPED = new Set(["auprefix", "pssearch", "gpssearch", "gsrsearch"]),
		/** Splits a query into what was typed and all else that affects the answer. */
		// oxlint-disable-next-line unicorn/consistent-function-scoping -- see above
		readQuery = (search) => {
			const rest = new URLSearchParams();
			let typed = "";

			for (const [name, value] of new URLSearchParams(search)) {
				if (TYPED.has(name)) {
					typed = value.toLowerCase();
					rest.set(name, "");
				} else if (!/limit$|maxage$|^iiurlwidth$/.test(name)) {
					rest.set(name, value);
				}
			}

			rest.sort();

			return { typed, rest: rest.toString() };
		},
		merge = (one, other) => {
			if (Array.isArray(one) && Array.isArray(other)) {
				return [...one, ...other];
			}

			if (one && other && typeof one === "object" && typeof other === "object") {
				const merged = { ...one };

				for (const [key, value] of Object.entries(other)) {
					merged[key] = key in one ? merge(one[key], value) : value;
				}

				return merged;
			}

			return other;
		},
		// The action API's answers. Each was recorded with a full name typed, so
		// part of one gets the answers for all the names that start that way.
		recorded = answers.map(([query, body]) => ({ ...readQuery(query), body })),
		// oxlint-disable-next-line typescript/unbound-method -- called with its own `this` below
		originalOpen = XMLHttpRequest.prototype.open;

	XMLHttpRequest.prototype.open = function open(method, address, ...rest) {
		const url = new URL(address, location.href);

		if (!url.pathname.endsWith("/api.php")) {
			originalOpen.call(this, method, address, ...rest);
			return;
		}

		const query = readQuery(url.search),
			alike = recorded.filter((one) => one.rest === query.rest);

		if (alike.length === 0) {
			console.error(`Not in the recording: ${url.search}`);
		}

		const body = alike
				.filter((one) => one.typed.startsWith(query.typed))
				.reduce((all, one) => merge(all, one.body), {}),
			file = new Blob([JSON.stringify(body)], { type: "application/json" });

		originalOpen.call(this, method, URL.createObjectURL(file), ...rest);
	};

	// Links lead to pages that were never recorded.
	addEventListener(
		"click",
		(event) => {
			const link = event.target instanceof Element && event.target.closest("a[href]");

			if (link && !link.getAttribute("href").startsWith("#")) {
				event.preventDefault();
			}
		},
		true,
	);
	// The middle button, which would open one in a new tab.
	addEventListener("auxclick", (event) => {
		if (event.target instanceof Element && event.target.closest("a[href]")) {
			event.preventDefault();
		}
	});
	// The command palette goes to its results itself. Where the browser can't call
	// that off, the homepage brings the recording back.
	window.open = () => ({});
	window.navigation?.addEventListener("navigate", (event) => {
		if (event.cancelable && event.navigationType !== "reload" && !event.hashChange) {
			event.preventDefault();
		}
	});

	// Left to the browser, a link to a section would scroll the homepage as well.
	addEventListener("click", (event) => {
		const link = event.target instanceof Element && event.target.closest('a[href^="#"]');

		if (!link || event.defaultPrevented) {
			return;
		}

		event.preventDefault();

		const target = document.getElementById(
				decodeURIComponent(link.getAttribute("href").slice(1)),
			),
			padding = Number.parseFloat(
				getComputedStyle(document.documentElement).scrollPaddingTop,
			);

		scrollTo({
			top: target ? target.getBoundingClientRect().top + window.scrollY - (padding || 0) : 0,
		});

		if (target) {
			if (target.tabIndex < 0) {
				target.tabIndex = -1;
			}

			target.focus({ preventScroll: true });
		}
	});
}
