import { compressFile, decompressFile } from './gzipService.js'

async function run() {
    try {
        const compressed = await compressFile('./files/source.txt')
        console.log('Compressed:', compressed)

        const decompressed = await decompressFile(compressed, './files/source_decompressed.txt')
        console.log('Decompressed:', decompressed)
    } catch (error) {
        console.error('Error:', error.code || '', error.message)
    }
}

run()