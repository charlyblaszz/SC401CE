let questions = [];
let currentIndex = 0;
let score = 0;
let answered = false;

fetch("preguntas.json")
.then(res => res.json())
.then(data => {
    questions = data.questions;
    document.getElementById("caseStudy").innerText = data.caseStudy;
    loadQuestion();
});

function togglePanel(){
    document.getElementById("casePanel").classList.toggle("collapsed");
}

function loadQuestion(){

    if(currentIndex >= questions.length){
        finishQuiz();
        return;
    }

    answered = false;
    document.getElementById("feedback").innerHTML = "";
    document.getElementById("score").innerHTML = "";

    const q = questions[currentIndex];

    document.getElementById("questionText").innerText =
        `Pregunta ${currentIndex + 1}: ${q.question}`;

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";

    // 👉 Preguntas normales (radio)
    if(!q.type){

        for(let key in q.options){
            optionsDiv.innerHTML += `
            <div class="option">
                <input type="radio" name="answer" value="${key}">
                ${key}. ${q.options[key]}
            </div>`;
        }

    }

    // 👉 Preguntas con dropdown
    if(q.type === "dropdown"){

        q.items.forEach((item, index) => {

            let html = `
            <div class="option">
                <strong>${item.label}</strong><br>
                <select id="dropdown_${index}">
                    <option value="">-- Selecciona --</option>
            `;

            item.options.forEach(opt => {
                html += `<option value="${opt}">${opt}</option>`;
            });

            html += `
                </select>
            </div>
            `;

            optionsDiv.innerHTML += html;
        });
    }
}

function submitAnswer(){

    if(answered) return;

    const q = questions[currentIndex];
    const feedback = document.getElementById("feedback");

    // 👉 Pregunta normal
    if(!q.type){

        const radios = document.getElementsByName("answer");
        let selected = null;

        for(let r of radios){
            if(r.checked){
                selected = r.value;
                break;
            }
        }

        if(!selected){
            alert("Selecciona una respuesta");
            return;
        }

        if(selected === q.correct){
            score++;
            feedback.innerHTML = `✅ Correcto<br><strong>Por qué sí:</strong> ${q.explanation.yes}`;
        } else {
            feedback.innerHTML = `
            ❌ Incorrecto<br>
            <strong>Respuesta correcta:</strong> ${q.correct}<br><br>
            <strong>Por qué sí:</strong> ${q.explanation.yes}
            `;
        }
    }

    // 👉 Pregunta dropdown
    if(q.type === "dropdown"){

        let allCorrect = true;

        q.items.forEach((item, index) => {
            const selected = document.getElementById(`dropdown_${index}`).value;

            if(selected !== item.correct){
                allCorrect = false;
            }
        });

        if(allCorrect){
            score++;
            feedback.innerHTML = `✅ Correcto<br><strong>Por qué sí:</strong> ${q.explanation.yes}`;
        } else {
            feedback.innerHTML = `
            ❌ Incorrecto<br>
            <strong>Por qué sí:</strong> ${q.explanation.yes}
            `;
        }
    }

    answered = true;
}

function nextQuestion(){

    if(!answered){
        alert("Primero responde la pregunta");
        return;
    }

    currentIndex++;
    loadQuestion();
}

function finishQuiz(){

    document.getElementById("questionText").innerText = "Examen finalizado";
    document.getElementById("options").innerHTML = "";
    document.getElementById("feedback").innerHTML = "";

    const percent = Math.round((score / questions.length) * 100);

    document.getElementById("score").innerHTML = `
        Puntaje: ${score} de ${questions.length}<br>
        Calificación: ${percent}%
    `;
}

function restartQuiz(){
    currentIndex = 0;
    score = 0;
    document.getElementById("score").innerHTML = "";
    loadQuestion();
}
