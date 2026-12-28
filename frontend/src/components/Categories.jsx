const categories = [
  {
    name: "MEN",
    image: "photo-1521572163474-6864f9cf17ab",
  },
  {
    name: "WOMEN",
    image: "photo-1503341504253-dff4815485f1",
  },
  {
    name: "OVERSIZED",
    image: "photo-1576566588028-4147f3842f27",
  },
];

function Categories({ selectedCategory = "ALL", onSelectCategory }) {
  const handleCardClick = (e, categoryName) => {
    if (!onSelectCategory) return;
    e.preventDefault();
    onSelectCategory(categoryName);
  };

  return (
    <section className="section" id="categories">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FIND YOUR FIT</p>
          <h2>STYLEBHARAT ORIGINALS</h2>
        </div>
        <p>Styles made for everyone.</p>
      </div>

      <div className="category-grid">
        {categories.map((category) => {
          const isSelected = selectedCategory === category.name;
          return (
            <a
              href={`/collection/${category.name.toLowerCase()}`}
              className={`category-card ${isSelected ? "selected-category" : ""}`}
              key={category.name}
              onClick={(e) => handleCardClick(e, category.name)}
            >
              <img
                src={`https://images.unsplash.com/${category.image}?w=700`}
                alt={category.name}
              />
              <div className="category-overlay">
                <h3>{category.name}</h3>
                <span>EXPLORE →</span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export default Categories;
