const text = "See a problem. Report it. Fix your city.";
let i = 0;

setTimeout(() => {
    const typingWrapper = document.getElementById('subtitle');
    typingWrapper.style.opacity = '1';
    
    function typeWriter() {
        if (i < text.length) {
            typingWrapper.innerHTML += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        } else {
            setTimeout(() => {
                document.getElementById('splash').style.opacity = '0';
                setTimeout(() => {
                    window.location.href = 'selection.html';
                }, 1000);
            }, 1500);
        }
    }
    typeWriter();
}, 1500);
