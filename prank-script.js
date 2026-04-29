// Optional: Add click functionality to go back to menu
document.addEventListener('click', () => {
    window.location.href = 'index.html';
});

// Optional: Add keyboard shortcut to go back
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
        window.location.href = 'index.html';
    }
});
