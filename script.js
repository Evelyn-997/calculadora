// script.js
// script.js

class CompetenceEvaluator {
  constructor() {
    this.categories = [
      {
        name: "Marca Personal",
        icon: "🌟",
        skills: [
          { name: "Experiencia", value: 5 },
          { name: "Formación", value: 5 },
          { name: "Habilidades blandas", value: 5 },
          { name: "Ejecución", value: 5 }
        ]
      },
      {
        name: "Comunicación",
        icon: "💬",
        skills: [
          { name: "Networking", value: 5 },
          { name: "Circuntancias", value: 5 }
        ]
      },
      {
        name: "Mercado",
        icon: "👥",
        skills: [{ name: "Mercado", value: 5 }]
      }
    ];

    // Referencia por categoría (misma escala 0..10 que tus sliders)
    this.referenceAverages = {
      "Marca Personal": 7.0,
      "Comunicación": 7.0,
      "Mercado": 7.0
    };

    this.recommendationsDB = {
      "Autoconocimiento": {
        low: "Realiza un test DISC o MBTI para entender tu personalidad. Lleva un diario de logros.",
        medium: "Profundiza en tu propuesta de valor única. Busca feedback de colegas.",
        high: "Comparte tu experiencia en mentorías. Escribe artículos sobre tu expertise."
      },
      "Networking": {
        low: "Asiste a 1 evento profesional al mes. Actualiza tu perfil de LinkedIn.",
        medium: "Participa activamente en grupos de tu sector. Organiza cafés virtuales.",
        high: "Habla en eventos."
      },
      "Habilidades blandas": {
        low: "Mejora la escucha activa. Practica la empatía en conversaciones diarias.",
        medium: "Prioriza áreas como comunicación, trabajo en equipo y liderazgo saliendo de tu zona de confort.",
        high: "Ajustar el estilo de comunicación a diferentes personas, culturas o situaciones cambiantes."
      },
      "Formacion": {
        low: "Mejora la escucha activa. Practica la empatía en conversaciones diarias.",
        medium: "Prioriza áreas como comunicación, trabajo en equipo y liderazgo saliendo de tu zona de confort.",
        high: "Ajustar el estilo de comunicación a diferentes personas, culturas o situaciones cambiantes."
      }
    };

    this.init();
  }

  init() {
    this.renderCategories();
    this.attachEventListeners();
    this.updateResults();
  }

  renderCategories() {
    const grid = document.getElementById("evaluationGrid");
    if (!grid) return;

    grid.innerHTML = "";
    this.categories.forEach(category => {
      const categoryCard = this.createCategoryCard(category);
      grid.appendChild(categoryCard);
    });
  }

  createCategoryCard(category) {
    const card = document.createElement("div");
    card.className = "category-card";

    let skillsHTML = "";
    category.skills.forEach((skill, index) => {
      skillsHTML += `
        <div class="skill-item">
          <div class="skill-label">
            <span>${skill.name}</span>
            <span class="skill-value" id="value-${category.name}-${index}">${skill.value}</span>
          </div>
          <input type="range"
                 class="skill-slider"
                 min="0"
                 max="10"
                 value="${skill.value}"
                 data-category="${category.name}"
                 data-skill="${skill.name}"
                 data-index="${index}"
                 id="slider-${category.name}-${index}">
        </div>
      `;
    });

    card.innerHTML = `
      <h3 class="category-title">${category.icon} ${category.name}</h3>
      ${skillsHTML}
    `;

    return card;
  }

  attachEventListeners() {
    const sliders = document.querySelectorAll(".skill-slider");
    sliders.forEach(slider => {
      slider.addEventListener("input", e => this.handleSliderChange(e));
    });
  }

  handleSliderChange(event) {
    const slider = event.target;
    const categoryName = slider.dataset.category;
    const index = Number(slider.dataset.index);

    const categoryObj = this.categories.find(c => c.name === categoryName);
    if (categoryObj && categoryObj.skills[index]) {
      categoryObj.skills[index].value = Number(slider.value);
    }

    const valueDisplay = document.getElementById(`value-${categoryName}-${index}`);
    if (valueDisplay) valueDisplay.textContent = slider.value;

    this.updateResults();
  }

  // Calcula:
  // - byCategory: media por categoría (0..10)
  // - totalsByCategory: suma por categoría
  // - global: producto de sumas por categoría (score 0..8000 aprox si tus sumas están en rangos razonables)
  calculateAverages() {
    let totalSum = 0;
    let totalSkills = 0;

    const categoryAverages = {};
    const categoryTotals = {};

    this.categories.forEach(category => {
      const categorySum = category.skills.reduce((sum, skill) => sum + skill.value, 0);
      const categoryAvg = categorySum / category.skills.length;

      categoryTotals[category.name] = categorySum;
      categoryAverages[category.name] = Number(categoryAvg.toFixed(1));

      totalSum += categorySum;
      totalSkills += category.skills.length;
    });

    const globalScore = Object.values(categoryTotals).reduce((prod, n) => prod * n, 1);
    const globalAverageClassic = totalSkills ? totalSum / totalSkills : 0;

    return {
      global: globalScore,
      globalAverageClassic: Number(globalAverageClassic.toFixed(1)),
      byCategory: categoryAverages,
      totalsByCategory: categoryTotals
    };
  }

  classifyScore(score) {
    if (score >= 5800 && score <= 8000) return "Excelente";
    if (score >= 4000 && score <= 5799) return "Muy buena";
    if (score >= 2700 && score <= 3999) return "Buena";
    if (score >= 1000 && score <= 2699) return "En Media";
    return "Debajo de la Media";
  }

  identifyStrengthsAndWeaknesses() {
    const strengths = [];
    const weaknesses = [];
    const threshold = 7;

    this.categories.forEach(category => {
      category.skills.forEach(skill => {
        if (skill.value >= threshold) {
          strengths.push({ name: skill.name, category: category.name, value: skill.value });
        } else if (skill.value <= 5) {
          weaknesses.push({ name: skill.name, category: category.name, value: skill.value });
        }
      });
    });

    strengths.sort((a, b) => b.value - a.value);
    weaknesses.sort((a, b) => a.value - b.value);

    return { strengths, weaknesses };
  }

  generateRecommendations(weaknesses) {
    const recommendations = [];

    weaknesses.forEach(w => {
      const skillName = w.name;
      const value = w.value;

      let level = "low";
      if (value > 3 && value <= 5) level = "medium";
      if (value > 5) level = "high";

      const recommendation =
        this.recommendationsDB[skillName]?.[level] ??
        `Te recomendamos buscar recursos para desarrollar ${skillName}. Considera cursos online, libros o mentorías especializadas.`;

      recommendations.push({
        skill: skillName,
        recommendation,
        priority: value <= 3 ? "Alta" : "Media"
      });
    });

    return recommendations;
  }

  updateResults() {
    const averages = this.calculateAverages();
    const { strengths, weaknesses } = this.identifyStrengthsAndWeaknesses();
    // const recommendations = this.generateRecommendations(weaknesses); // si lo quieres activar

    const score = averages.global;
    const level = this.classifyScore(score);

    const userAverageEl = document.getElementById("userAverage");
    if (userAverageEl) userAverageEl.textContent = String(score);

    const levelEl = document.getElementById("userLevel");
    if (levelEl) levelEl.textContent = level;

    // Referencia (aquí tienes 2 opciones)
    // A) referencia fija por score (como tú estabas haciendo)
    const referenceScore = 4000;
    const referenceEl = document.getElementById("referenceAverage");
    if (referenceEl) referenceEl.textContent = String(referenceScore);

    // Gráfico por categoría (medias 0..10)
    this.drawCategoryChart(averages.byCategory);
    this.drawSkillsChart();

    // Barra de comparación (0..8000)
    const comparisonProgress = document.getElementById("comparisonProgress");
    if (comparisonProgress) {
      const percentage = Math.min(100, Math.max(0, (score / 8000) * 100));
      comparisonProgress.style.width = `${percentage}%`;
    }

    this.updateStrengthsList(strengths);
    this.updateWeaknessesList(weaknesses);

    // this.updateRecommendations(recommendations);
  }

  updateStrengthsList(strengths) {
    const list = document.getElementById("strengthsList");
    if (!list) return;

    list.innerHTML = strengths.length
      ? strengths.map(s => `<li>🌟 ${s.name}: ${s.value}/10 (${s.category})</li>`).join("")
      : "<li>Sigue trabajando, identifica tus áreas de mejora</li>";
  }

  updateWeaknessesList(weaknesses) {
    const list = document.getElementById("improvementsList");
    if (!list) return;

    list.innerHTML = weaknesses.length
      ? weaknesses.map(w => `<li>📌 ${w.name}: ${w.value}/10 - Prioriza esta área</li>`).join("")
      : "<li>¡Excelente! No hay áreas críticas de mejora</li>";
  }

  updateRecommendations(recommendations) {
    const container = document.getElementById("recommendationsList");
    if (!container) return;

    if (!recommendations.length) {
      container.innerHTML =
        '<div class="recommendation-item">¡Fantástico! Mantén tu nivel y considera mentorizar a otros.</div>';
      return;
    }

    container.innerHTML = recommendations
      .map(
        rec => `
        <div class="recommendation-item">
          <strong>${rec.skill} - Prioridad ${rec.priority}</strong>
          <p>${rec.recommendation}</p>
        </div>
      `
      )
      .join("");
  }

  getAllSkillsFlat() {
    const items = [];
    this.categories.forEach(category => {
        category.skills.forEach(skill => {
        items.push({
            category: category.name,
            name: skill.name,
            value: skill.value
        });
        });
    });
    return items;
 }

  // Dibuja barras por CATEGORÍA (media usuario vs referencia)
  drawCategoryChart(categoryAverages) {
    const canvas = document.getElementById("resultsChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    const cssWidth = canvas.clientWidth || canvas.width;
    const cssHeight = canvas.clientHeight || canvas.height;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const labels = Object.keys(categoryAverages);
    const userValues = labels.map(l => categoryAverages[l]);
    const refValues = labels.map(l => this.referenceAverages[l] ?? 5);

    const padding =  { top: 40, right: 20, bottom: 80, left: 50 };
    const w = cssWidth;
    const h = cssHeight;
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const maxY = 10;
    const step = 2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // grid horizontal
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.font = "12px Inter, system-ui, Arial";

    for (let y = 0; y <= maxY; y += step) {
      const py = padding.top + chartH - (y / maxY) * chartH;
      ctx.beginPath();
      ctx.moveTo(padding.left, py);
      ctx.lineTo(padding.left + chartW, py);
      ctx.stroke();
      ctx.fillText(String(y), 12, py + 4);
    }

    // axes
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + chartH);
    ctx.lineTo(padding.left + chartW, padding.top + chartH);
    ctx.stroke();

    // bars
    const groupCount = labels.length;
    const groupGap = 18;
    const groupW = (chartW - groupGap * (groupCount - 1)) / groupCount;
    const barGap = 10;
    const barW = (groupW - barGap) / 2;

    labels.forEach((label, i) => {
      const x0 = padding.left + i * (groupW + groupGap);
      const userV = userValues[i];
      const refV = refValues[i];

      const userH = (userV / maxY) * chartH;
      const refH = (refV / maxY) * chartH;
      const yBase = padding.top + chartH;

      ctx.fillStyle = "rgba(59, 130, 246, 0.85)";
      ctx.fillRect(x0, yBase - userH, barW, userH);

      ctx.fillStyle = "rgba(16, 185, 129, 0.75)";
      ctx.fillRect(x0 + barW + barGap, yBase - refH, barW, refH);

      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.font = "12px Inter, system-ui, Arial";
      ctx.fillText(userV.toFixed(1), x0, yBase - userH - 6);
      ctx.fillText(refV.toFixed(1), x0 + barW + barGap, yBase - refH - 6);

      ctx.fillStyle = "rgba(0,0,0,0.7)";
      const text = label.length > 14 ? label.slice(0, 14) + "…" : label;
      ctx.fillText(text, x0, h - 18);
    });

    // legend
    const legendY = 14;
    ctx.font = "12px Inter, system-ui, Arial";

    ctx.fillStyle = "rgba(59, 130, 246, 0.85)";
    ctx.fillRect(padding.left, legendY - 10, 12, 12);
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillText("Tu media", padding.left + 18, legendY);

    ctx.fillStyle = "rgba(16, 185, 129, 0.75)";
    ctx.fillRect(padding.left + 90, legendY - 10, 12, 12);
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillText("Referencia", padding.left + 108, legendY);
  }

    // Dibuja barras por SKILL (valor usuario)
    drawSkillsChart() {
        const canvas = document.getElementById("skillsChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        const dpr = window.devicePixelRatio || 1;

        const cssWidth = canvas.clientWidth || canvas.width;
        const cssHeight = canvas.clientHeight || canvas.height;

        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const w = cssWidth;
        const h = cssHeight;

        const padding = { top: 40, right: 20, bottom: 80, left: 50 };
        const chartW = w - padding.left - padding.right;
        const chartH = h - padding.top - padding.bottom;

        const data = this.getAllSkillsFlat();
        if (!data.length) return;

        const maxY = 10;
        const step = 2;

        const colorForValue = (v) => {
            if (v < 5) return "rgba(239, 68, 68, 0.85)";      // rojo
            if (v <= 7) return "rgba(245, 158, 11, 0.85)";    // amarillo
            return "rgba(34, 197, 94, 0.85)";                 // verde
        };

        // Limpieza
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);

        // Título
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.font = "14px Inter, system-ui, Arial";
        ctx.fillText("Valores por skill (0–10)", padding.left, 22);

        // Rejilla horizontal + etiquetas eje Y
        ctx.strokeStyle = "rgba(0,0,0,0.08)";
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.font = "12px Inter, system-ui, Arial";

        for (let y = 0; y <= maxY; y += step) {
            const py = padding.top + chartH - (y / maxY) * chartH;

            ctx.beginPath();
            ctx.moveTo(padding.left, py);
            ctx.lineTo(padding.left + chartW, py);
            ctx.stroke();

            ctx.fillText(String(y), 12, py + 4);
        }

        // Ejes
        ctx.strokeStyle = "rgba(0,0,0,0.2)";
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top);
        ctx.lineTo(padding.left, padding.top + chartH);
        ctx.lineTo(padding.left + chartW, padding.top + chartH);
        ctx.stroke();

        // Barras
        const barCount = data.length;
        const barGap = 14;
        const barWidth = (chartW - barGap * (barCount - 1)) / barCount;
        const yBase = padding.top + chartH;

        data.forEach((item, i) => {
            const x = padding.left + i * (barWidth + barGap);
            const v = Number(item.value) || 0;
            const barHeight = (v / maxY) * chartH;

            // Barra (color por nivel)
            ctx.fillStyle = colorForValue(v);
            ctx.fillRect(x, yBase - barHeight, barWidth, barHeight);

            // Valor encima
            ctx.fillStyle = "rgba(0,0,0,0.75)";
            ctx.font = "12px Inter, system-ui, Arial";
            const valueText = v.toFixed(0);
            ctx.fillText(valueText, x + barWidth / 2 - 4, yBase - barHeight - 6);

            // Etiqueta (rotada)
            ctx.save();
            ctx.translate(x + barWidth / 2, yBase + 12);
            ctx.rotate(-Math.PI / 4);
            ctx.fillStyle = "rgba(0,0,0,0.75)";
            ctx.font = "11px Inter, system-ui, Arial";
            const label = item.name.length > 14 ? item.name.slice(0, 14) + "…" : item.name;
            ctx.fillText(label, 0, 0);
            ctx.restore();
        });

        // Leyenda
        const legendX = padding.left;
        const legendY = 40;

        ctx.font = "12px Inter, system-ui, Arial";
        ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
        ctx.fillRect(legendX, legendY - 10, 12, 12);
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillText("< 5", legendX + 18, legendY);

        ctx.fillStyle = "rgba(245, 158, 11, 0.85)";
        ctx.fillRect(legendX + 60, legendY - 10, 12, 12);
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillText("5–7", legendX + 78, legendY);

        ctx.fillStyle = "rgba(34, 197, 94, 0.85)";
        ctx.fillRect(legendX + 125, legendY - 10, 12, 12);
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillText("> 7", legendX + 163, legendY);
        }
}

// Inicializar la aplicación
document.addEventListener("DOMContentLoaded", () => {
  new CompetenceEvaluator();
});