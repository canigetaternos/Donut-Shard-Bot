const { spawn } = require('child_process');

// Daftar nama bot kamu
const botNames = [
    'eleskasdyid', 'shanzsa', 'lelegoraneg', 'ikan suwir', 'pecell lele','risdakxyz','yishunshn','wanwanepic','lalahbilqis','andracpkaas','jmetkudaci','xetxetdos'
    // Tambahkan sampai 20 nama di sini
];

botNames.forEach((name, index) => {
    // Jeda 10 detik antar bot agar IP tidak diblokir karena login massal
    setTimeout(() => {
        console.log(` [MASTER] Menjalankan ${name}...`);
        const child = spawn('node', ['bot.js', name]);

        child.stdout.on('data', (data) => process.stdout.write(data.toString()));
        child.stderr.on('data', (data) => process.stderr.write(`[${name}-ERR] ${data}`));

    }, index * 10000); 
});