/**
 * ============================================
 * SCRIPT LOGICO: CICLO DE VIDA CRUD
 * ============================================
 * Autor: Grupo 7
 * API Base: https://jsonplaceholder.typicode.com/todos
 */

const API_URL = 'https://jsonplaceholder.typicode.com/todos';

// Variable global para almacenar el estado de las tareas localmente
let listaDeTareas = [];

// Elementos del DOM
const taskForm = document.getElementById('taskForm');
const taskIdInput = document.getElementById('taskId');
const taskTitleInput = document.getElementById('taskTitle');
const submitBtn = document.getElementById('submitBtn');
const formTitle = document.getElementById('formTitle');
const taskError = document.getElementById('taskError');
const tasksContainer = document.getElementById('tasksContainer');
const taskCount = document.getElementById('taskCount');

// ============================================
// OPERACIÓN 1: LISTAR TAREAS (READ - GET)
// ============================================
async function listarTareas() {
    try {
        // Si la lista local ya tiene datos, renderizamos directamente para no perder las ediciones/eliminaciones
        if (listaDeTareas.length > 0) {
            renderizarLista(listaDeTareas);
            return;
        }

        // Enviar petición GET inicial
        const respuesta = await fetch(API_URL);
        const datos = await respuesta.json();
        
        // REQUERIMIENTO: Verificar en consola la respuesta antes de renderizar
        console.log("📡 [GET] Datos obtenidos de la API:", datos);
        
        // REQUERIMIENTO: Guardar las primeras 5 tareas en nuestro estado local
        listaDeTareas = datos.slice(0, 5);
        
        renderizarLista(listaDeTareas);
    } catch (error) {
        console.error("Error al ejecutar GET:", error);
    }
}

function renderizarLista(tareas) {
    tasksContainer.innerHTML = '';
    taskCount.textContent = `${tareas.length} tareas`;

    tareas.forEach(tarea => {
        const item = document.createElement('div');
        item.classList.add('message-card');
        
        item.innerHTML = `
            <div class="message-card__header">
                <span class="message-card__username">ID Tarea: #${tarea.id}</span>
                <span class="message-card__timestamp">${tarea.completed ? '✅ Realizada' : '⏳ Pendiente'}</span>
            </div>
            <div class="message-card__content">${tarea.title}</div>
            <div class="message-card__actions" style="margin-top: 10px; display: flex; gap: 8px;">
                <button class="btn-edit" data-id="${tarea.id}" data-title="${tarea.title}" style="background: #2563eb; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Actualizar</button>
                <button class="btn-delete" data-id="${tarea.id}" style="background: #dc2626; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Eliminar</button>
            </div>
        `;
        tasksContainer.appendChild(item);
    });
}

// ============================================
// OPERACIÓN 2 Y 3: CREAR (POST) / ACTUALIZAR (PUT)
// ============================================
taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const titulo = taskTitleInput.value.trim();
    const id = taskIdInput.value;

    // Validación básica del input
    if (!titulo) {
        taskError.textContent = "Debes escribir una descripción para la tarea.";
        taskTitleInput.classList.add('error');
        return;
    }

    if (id) {
        // --- ACTUALIZAR TAREA (PUT) ---
        const objetoTarea = {
            id: parseInt(id),
            title: titulo,
            completed: false,
            userId: 1
        };

        try {
            console.log(`📡 [PUT] Enviando actualización para la tarea ID: ${id}`);
            const respuesta = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(objetoTarea)
            });
            const resultado = await respuesta.json();
            console.log("✅ [PUT] Respuesta del servidor:", resultado);

            // SOLUCIÓN: Actualizamos el elemento dentro de nuestra lista local
            const index = listaDeTareas.findIndex(t => t.id === parseInt(id));
            if (index !== -1) {
                listaDeTareas[index] = objetoTarea;
            }

            alert(`Tarea #${id} actualizada con éxito.`);
        } catch (error) {
            console.error("Error al ejecutar PUT:", error);
        }
    } else {
        // --- CREAR TAREA (POST) ---
        // Generamos un ID único simulado para la nueva tarea local
        const nuevoId = listaDeTareas.length > 0 ? Math.max(...listaDeTareas.map(t => t.id)) + 1 : 1;
        
        const objetoTarea = {
            id: nuevoId,
            title: titulo,
            completed: false,
            userId: 1
        };

        try {
            console.log("📡 [POST] Enviando nueva tarea al servidor...");
            const respuesta = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(objetoTarea)
            });
            const resultado = await respuesta.json();
            console.log("✅ [POST] Respuesta del servidor:", resultado);

            // SOLUCIÓN: Agregamos la nueva tarea al inicio de nuestra lista local
            listaDeTareas.unshift(objetoTarea);

            alert("Nueva tarea creada con éxito.");
        } catch (error) {
            console.error("Error al ejecutar POST:", error);
        }
    }

    // Resetear el formulario tras la operación
    taskForm.reset();
    taskIdInput.value = '';
    formTitle.textContent = "Crear Tarea";
    submitBtn.querySelector('.btn__text').textContent = "Guardar Tarea";
    taskTitleInput.classList.remove('error');
    taskError.textContent = "";

    // REQUERIMIENTO: Refrescar el estado visual del DOM usando nuestra lista actualizada
    listarTareas();
});

// ============================================
// OPERACIÓN 4: ELIMINAR TAREA (DELETE)
// ============================================
tasksContainer.addEventListener('click', async (event) => {
    
    // Detectar botón de eliminar
    if (event.target.classList.contains('btn-delete')) {
        const id = event.target.dataset.id;
        
        if (confirm(`¿Seguro que deseas eliminar la tarea #${id}?`)) {
            try {
                console.log(`📡 [DELETE] Solicitando eliminación del ID: ${id}`);
                const respuesta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
                
                console.log(`✅ [DELETE] Código de estado de respuesta: ${respuesta.status}`);
                
                // SOLUCIÓN: Filtramos la lista local para remover el elemento eliminado
                listaDeTareas = listaDeTareas.filter(t => t.id !== parseInt(id));
                
                alert(`Tarea #${id} eliminada de forma correcta.`);
                
                // Refrescar la pantalla con la lista local mutada
                listarTareas();
            } catch (error) {
                console.error("Error al ejecutar DELETE:", error);
            }
        }
    }

    // Detectar botón de capturar datos para Actualizar
    if (event.target.classList.contains('btn-edit')) {
        taskIdInput.value = event.target.dataset.id;
        taskTitleInput.value = event.target.dataset.title;
        
        formTitle.textContent = `Actualizar Tarea #${event.target.dataset.id}`;
        submitBtn.querySelector('.btn__text').textContent = "Modificar Nombre";
        taskTitleInput.focus();
    }
});

// Limpiar estados de error al escribir
taskTitleInput.addEventListener('input', () => {
    taskTitleInput.classList.remove('error');
    taskError.textContent = "";
});

// Inicializar la aplicación con el primer GET
document.addEventListener('DOMContentLoaded', listarTareas);