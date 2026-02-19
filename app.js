// Recipe data - Foundation for all 4 parts
const recipes = [
	{
		id: 1,
		title: "Classic Spaghetti Carbonara",
		time: 25,
		difficulty: "easy",
		description: "A creamy Italian pasta dish made with eggs, cheese, pancetta, and black pepper.",
		category: "pasta"
	},
	{
		id: 2,
		title: "Chicken Tikka Masala",
		time: 45,
		difficulty: "medium",
		description: "Tender chicken pieces in a creamy, spiced tomato sauce.",
		category: "curry"
	},
	{
		id: 3,
		title: "Homemade Croissants",
		time: 180,
		difficulty: "hard",
		description: "Buttery, flaky French pastries that require patience but deliver amazing results.",
		category: "baking"
	},
	{
		id: 4,
		title: "Greek Salad",
		time: 15,
		difficulty: "easy",
		description: "Fresh vegetables, feta cheese, and olives tossed in olive oil and herbs.",
		category: "salad"
	},
	{
		id: 5,
		title: "Beef Wellington",
		time: 120,
		difficulty: "hard",
		description: "Tender beef fillet coated with mushroom duxelles and wrapped in puff pastry.",
		category: "meat"
	},
	{
		id: 6,
		title: "Vegetable Stir Fry",
		time: 20,
		difficulty: "easy",
		description: "Colorful mixed vegetables cooked quickly in a savory sauce.",
		category: "vegetarian"
	},
	{
		id: 7,
		title: "Pad Thai",
		time: 30,
		difficulty: "medium",
		description: "Thai stir-fried rice noodles with shrimp, peanuts, and tangy tamarind sauce.",
		category: "noodles"
	},
	{
		id: 8,
		title: "Margherita Pizza",
		time: 60,
		difficulty: "medium",
		description: "Classic Italian pizza with fresh mozzarella, tomatoes, and basil.",
		category: "pizza"
	}
];

// DOM Selection - Get the container where recipes will be displayed
const recipeContainer = document.querySelector('#recipe-container');
console.log('recipeContainer:', recipeContainer);

// Function to create HTML for a single recipe card
const createRecipeCard = (recipe) => {
	return `
		<div class="recipe-card" data-id="${recipe.id}">
			<h3>${recipe.title}</h3>
			<div class="recipe-meta">
				<span>⏱️ ${recipe.time} min</span>
				<span class="difficulty ${recipe.difficulty}">${recipe.difficulty}</span>
			</div>
			<p>${recipe.description}</p>
		</div>
	`;
};

console.log(createRecipeCard(recipes[0]));

// Function to render recipes to the DOM
const renderRecipes = (recipesToRender) => {
	const recipeCardsHTML = recipesToRender
		.map(createRecipeCard)
		.join('');

	recipeContainer.innerHTML = recipeCardsHTML;
	console.log('Rendering complete! Total recipes:', recipesToRender.length);
};

/* -----------------------------
   Functional Filter & Sort
   ----------------------------- */

// Pure filter functions (do not mutate data)
const filterFns = {
	all: () => true,
	easy: (r) => r.difficulty === 'easy',
	medium: (r) => r.difficulty === 'medium',
	hard: (r) => r.difficulty === 'hard',
	quick: (r) => r.time < 30
};

// Comparator functions for sorting (pure)
const sortFns = {
	none: null,
	name: (a, b) => a.title.localeCompare(b.title),
	time: (a, b) => a.time - b.time
};

// App state (simple, immutable primitives)
let currentFilter = 'all';
let currentSort = 'none';

// Central update function: combine filter + sort and render
const updateDisplay = () => {
	const filterFn = filterFns[currentFilter] || filterFns.all;
	const comparator = sortFns[currentSort] || null;

	// Use .filter() and .slice() to avoid mutating `recipes`
	const filtered = recipes.filter(filterFn);
	const result = comparator ? filtered.slice().sort(comparator) : filtered;

	renderRecipes(result);
};

// Wire up UI buttons (filters)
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

	// Initialize active states
	setActive(filterButtons, currentFilter, 'filter');
	setActive(sortButtons, currentSort, 'sort');
};

// Initialize app
setupControls();
updateDisplay();

// Helpful logs
console.log('Total recipes:', recipes.length);
console.log('First recipe:', recipes[0]);

