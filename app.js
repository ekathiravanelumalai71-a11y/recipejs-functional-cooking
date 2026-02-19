const RecipeApp = (function () {
	// Recipe data (now includes steps and ingredients; some steps are nested)
	const recipes = [
		{
			id: 1,
			title: "Classic Spaghetti Carbonara",
			time: 25,
			difficulty: "easy",
			description: "A creamy Italian pasta dish made with eggs, cheese, pancetta, and black pepper.",
			category: "pasta",
			ingredients: [
				"200g spaghetti",
				"100g pancetta",
				"2 large eggs",
				"50g pecorino cheese",
				"Black pepper"
			],
			steps: [
				"Boil the pasta until al dente.",
				{ text: "Cook pancetta until crisp.", steps: ["Slice pancetta", "Fry until golden"] },
				"Whisk eggs and cheese together.",
				"Toss everything together off the heat and serve."
			]
		},
		{
			id: 2,
			title: "Chicken Tikka Masala",
			time: 45,
			difficulty: "medium",
			description: "Tender chicken pieces in a creamy, spiced tomato sauce.",
			category: "curry",
			ingredients: ["500g chicken", "200ml yogurt", "Tomato puree", "Garam masala"],
			steps: [
				"Marinate chicken in spices and yogurt.",
				"Grill or pan-fry the chicken.",
				"Prepare the sauce and simmer with chicken until cooked through."
			]
		},
		{
			id: 3,
			title: "Homemade Croissants",
			time: 180,
			difficulty: "hard",
			description: "Buttery, flaky French pastries that require patience but deliver amazing results.",
			category: "baking",
			ingredients: ["Flour", "Butter", "Yeast", "Milk", "Sugar"],
			steps: [
				"Prepare the dough and chill.",
				{
					text: "Laminate the dough (folding butter in):",
					steps: [
						"Roll dough",
						"Place butter slab",
						{ text: "Fold and rest:", steps: ["Fold into thirds", "Chill 30 minutes"] }
					]
				},
				"Shape croissants and bake until golden."
			]
		},
		{
			id: 4,
			title: "Greek Salad",
			time: 15,
			difficulty: "easy",
			description: "Fresh vegetables, feta cheese, and olives tossed in olive oil and herbs.",
			category: "salad",
			ingredients: ["Tomatoes", "Cucumber", "Feta", "Olives", "Olive oil"],
			steps: ["Chop vegetables", "Toss with dressing", "Add feta and serve"]
		},
		{
			id: 5,
			title: "Beef Wellington",
			time: 120,
			difficulty: "hard",
			description: "Tender beef fillet coated with mushroom duxelles and wrapped in puff pastry.",
			category: "meat",
			ingredients: ["Beef fillet", "Puff pastry", "Mushrooms", "Prosciutto"],
			steps: ["Sear the beef", "Prepare mushroom duxelles", "Wrap and bake until cooked"]
		},
		{
			id: 6,
			title: "Vegetable Stir Fry",
			time: 20,
			difficulty: "easy",
			description: "Colorful mixed vegetables cooked quickly in a savory sauce.",
			category: "vegetarian",
			ingredients: ["Mixed vegetables", "Soy sauce", "Garlic", "Sesame oil"],
			steps: ["Prepare vegetables", "High-heat stir-fry for 5-7 minutes", "Serve immediately"]
		},
		{
			id: 7,
			title: "Pad Thai",
			time: 30,
			difficulty: "medium",
			description: "Thai stir-fried rice noodles with shrimp, peanuts, and tangy tamarind sauce.",
			category: "noodles",
			ingredients: ["Rice noodles", "Shrimp", "Tamarind paste", "Peanuts"],
			steps: [
				"Soak noodles until pliable.",
				{ text: "Prepare sauce:", steps: ["Mix tamarind, fish sauce, sugar", "Adjust to taste"] },
				"Stir-fry noodles with shrimp and sauce."
			]
		},
		{
			id: 8,
			title: "Margherita Pizza",
			time: 60,
			difficulty: "medium",
			description: "Classic Italian pizza with fresh mozzarella, tomatoes, and basil.",
			category: "pizza",
			ingredients: ["Pizza dough", "Tomato sauce", "Mozzarella", "Basil"],
			steps: ["Preheat oven to high heat.", "Assemble toppings.", "Bake until crust is golden and cheese melted."]
		}
	];

	// DOM Selection
	const recipeContainer = document.querySelector('#recipe-container');
	const searchInput = document.querySelector('#search-input');
	const favoritesToggleBtn = document.querySelector('#favorites-toggle');
	const recipeCounterEl = document.querySelector('#recipe-counter');

	// App state
	let searchQuery = '';
	let showFavoritesOnly = false;

	// Favorites persistence (localStorage)
	const FAVORITES_KEY = 'recipejs_favorites_v1';
	const loadFavorites = () => {
		try {
			const raw = localStorage.getItem(FAVORITES_KEY);
			if (!raw) return new Set();
			const arr = JSON.parse(raw);
			return new Set(Array.isArray(arr) ? arr : []);
		} catch (e) {
			return new Set();
		}
	};
	const saveFavorites = (set) => {
		try {
			localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(set)));
		} catch (e) {
			// ignore
		}
	};

	const favorites = loadFavorites();

	// Simple debounce utility
	const debounce = (fn, wait = 250) => {
		let t = null;
		return (...args) => {
			clearTimeout(t);
			t = setTimeout(() => fn(...args), wait);
		};
	};

	// Utility: escape HTML to avoid injection when inserting strings
	const escapeHtml = (str) => {
		return String(str)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#039;');
	};

	// Recursive renderer for steps (supports nested steps)
	const renderSteps = (steps) => {
		if (!steps || !steps.length) return '';
		const items = steps.map(step => {
			if (typeof step === 'string') {
				return `<li>${escapeHtml(step)}</li>`;
			}
			if (typeof step === 'object' && step.text) {
				return `<li>${escapeHtml(step.text)}${renderSteps(step.steps)}</li>`;
			}
			return '';
		}).join('');

		return `<ol class="nested-steps">${items}</ol>`;
	};

	// Create HTML for a single recipe card (includes toggle buttons and placeholders)
	const createRecipeCard = (recipe) => {
		const isFav = favorites.has(String(recipe.id)) || favorites.has(recipe.id);
		return `
			<div class="recipe-card" data-id="${recipe.id}">
				<div class="card-top">
					<h3>${escapeHtml(recipe.title)}</h3>
					<button class="btn favorite-btn ${isFav ? 'favorited' : ''}" data-id="${recipe.id}" aria-pressed="${isFav}">${isFav ? '♥' : '♡'}</button>
				</div>
				<div class="recipe-meta">
					<span>⏱️ ${recipe.time} min</span>
					<span class="difficulty ${recipe.difficulty}">${escapeHtml(recipe.difficulty)}</span>
				</div>
				<p>${escapeHtml(recipe.description)}</p>
				<div class="card-actions">
					<button class="btn toggle-steps" data-id="${recipe.id}">Show Steps</button>
					<button class="btn toggle-ingredients" data-id="${recipe.id}">Show Ingredients</button>
				</div>
				<div class="details steps" data-id="${recipe.id}" hidden></div>
				<div class="details ingredients" data-id="${recipe.id}" hidden></div>
			</div>
		`;
	};

	// Function to render recipes to DOM
	const renderRecipes = (recipesToRender) => {
		const recipeCardsHTML = recipesToRender.map(createRecipeCard).join('');
		recipeContainer.innerHTML = recipeCardsHTML;
	};

	/* -----------------------------
	   Functional Filter & Sort
	   ----------------------------- */
	const filterFns = {
		all: () => true,
		easy: (r) => r.difficulty === 'easy',
		medium: (r) => r.difficulty === 'medium',
		hard: (r) => r.difficulty === 'hard',
		quick: (r) => r.time < 30
	};

	const sortFns = {
		none: null,
		name: (a, b) => a.title.localeCompare(b.title),
		time: (a, b) => a.time - b.time
	};

	let currentFilter = 'all';
	let currentSort = 'none';

	const updateDisplay = () => {
		const filterFn = filterFns[currentFilter] || filterFns.all;
		const comparator = sortFns[currentSort] || null;

		// start with difficulty/time filters
		let filtered = recipes.filter(filterFn);

		// apply favorites-only filter
		if (showFavoritesOnly) {
			filtered = filtered.filter(r => favorites.has(String(r.id)) || favorites.has(r.id));
		}

		// apply search (title or ingredients)
		if (searchQuery && searchQuery.trim().length) {
			const q = searchQuery.trim().toLowerCase();
			filtered = filtered.filter(r => {
				const inTitle = r.title.toLowerCase().includes(q);
				const inIngredients = (r.ingredients || []).some(i => String(i).toLowerCase().includes(q));
				return inTitle || inIngredients;
			});
		}

		const result = comparator ? filtered.slice().sort(comparator) : filtered;

		renderRecipes(result);

		// update counter: show how many are shown out of total recipes
		if (recipeCounterEl) {
			recipeCounterEl.textContent = `Showing ${result.length} of ${recipes.length} recipes`;
		}
	};

	// Event delegation for toggles inside recipe container
	const onCardClick = (e) => {
		const favBtn = e.target.closest('.favorite-btn');

		if (favBtn) {
			const id = favBtn.dataset.id;
			const key = String(id);
			if (favorites.has(key) || favorites.has(Number(id))) {
				favorites.delete(key);
				favBtn.classList.remove('favorited');
				favBtn.textContent = '♡';
				favBtn.setAttribute('aria-pressed', 'false');
			} else {
				favorites.add(key);
				favBtn.classList.add('favorited');
				favBtn.textContent = '♥';
				favBtn.setAttribute('aria-pressed', 'true');
			}
			saveFavorites(favorites);
			// when toggling favorites, refresh display to reflect favorites-only filter
			updateDisplay();
			return;
		}
		const stepsBtn = e.target.closest('.toggle-steps');
		const ingrBtn = e.target.closest('.toggle-ingredients');

		if (stepsBtn) {
			const id = stepsBtn.dataset.id;
			const detailEl = recipeContainer.querySelector(`.details.steps[data-id="${id}"]`);
			const recipe = recipes.find(r => String(r.id) === String(id));
			if (!detailEl) return;

			const isHidden = detailEl.hasAttribute('hidden');
			if (isHidden) {
				detailEl.innerHTML = renderSteps(recipe.steps);
				detailEl.removeAttribute('hidden');
				stepsBtn.textContent = 'Hide Steps';
			} else {
				detailEl.setAttribute('hidden', '');
				stepsBtn.textContent = 'Show Steps';
			}
		}

		if (ingrBtn) {
			const id = ingrBtn.dataset.id;
			const detailEl = recipeContainer.querySelector(`.details.ingredients[data-id="${id}"]`);
			const recipe = recipes.find(r => String(r.id) === String(id));
			if (!detailEl) return;

			const isHidden = detailEl.hasAttribute('hidden');
			if (isHidden) {
				// render ingredients as list
				const list = recipe.ingredients.map(i => `<li>${escapeHtml(i)}</li>`).join('');
				detailEl.innerHTML = `<ul class="ingredients-list">${list}</ul>`;
				detailEl.removeAttribute('hidden');
				ingrBtn.textContent = 'Hide Ingredients';
			} else {
				detailEl.setAttribute('hidden', '');
				ingrBtn.textContent = 'Show Ingredients';
			}
		}
	};

	// Wire up controls (filters/sorts) and container delegation
	const setupControls = () => {
		const filterButtons = document.querySelectorAll('.filter-btn');
		const sortButtons = document.querySelectorAll('.sort-btn');

		const setActive = (nodeList, key, valueAttr) => {
			nodeList.forEach(btn => btn.classList.toggle('active', btn.dataset[valueAttr] === key));
		};

		filterButtons.forEach(btn => {
			btn.addEventListener('click', () => {
				currentFilter = btn.dataset.filter;
				setActive(filterButtons, currentFilter, 'filter');
				updateDisplay();
			});
		});

		sortButtons.forEach(btn => {
			btn.addEventListener('click', () => {
				currentSort = btn.dataset.sort;
				setActive(sortButtons, currentSort, 'sort');
				updateDisplay();
			});
		});

		// initialize active states
		setActive(filterButtons, currentFilter, 'filter');
		setActive(sortButtons, currentSort, 'sort');

		// wire search input (debounced)
		if (searchInput) {
			const onSearch = debounce((e) => {
				searchQuery = e.target.value || '';
				updateDisplay();
			}, 220);

			searchInput.addEventListener('input', onSearch);
		}

		// favorites-only toggle
		if (favoritesToggleBtn) {
			// reflect initial state
			favoritesToggleBtn.classList.toggle('active', showFavoritesOnly);
			favoritesToggleBtn.setAttribute('aria-pressed', String(showFavoritesOnly));

			favoritesToggleBtn.addEventListener('click', () => {
				showFavoritesOnly = !showFavoritesOnly;
				favoritesToggleBtn.classList.toggle('active', showFavoritesOnly);
				favoritesToggleBtn.setAttribute('aria-pressed', String(showFavoritesOnly));
				updateDisplay();
			});
		}

		// delegate clicks inside recipe container
		recipeContainer.addEventListener('click', onCardClick);
	};

	// Public init method
	const init = () => {
		setupControls();
		updateDisplay();
	};

	return { init };
})();

// Start the app
RecipeApp.init();

