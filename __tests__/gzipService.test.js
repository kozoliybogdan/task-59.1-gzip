import fsp from 'fs/promises'
import path from 'path'
import os from 'os'
import { compressFile, decompressFile } from '../src/gzipService.js'

function uniqDir() {
    return fsp.mkdtemp(path.join(os.tmpdir(), 'task-59-1-'))
}

describe('DZ 59.1 gzip', () => {
    test('compressFile -> creates .gz and returns path', async () => {
        const dir = await uniqDir()
        const source = path.join(dir, 'source.txt')
        await fsp.writeFile(source, 'hello gzip', 'utf8')

        const gzPath = await compressFile(source)
        expect(gzPath.endsWith('.gz')).toBe(true)

        const stat = await fsp.stat(gzPath)
        expect(stat.size).toBeGreaterThan(0)
    })

    test('decompressFile -> restores original content', async () => {
        const dir = await uniqDir()
        const source = path.join(dir, 'source.txt')
        await fsp.writeFile(source, 'hello gzip\nline2', 'utf8')

        const gzPath = await compressFile(source)

        const out = path.join(dir, 'out.txt')
        const outPath = await decompressFile(gzPath, out)

        const content = await fsp.readFile(outPath, 'utf8')
        expect(content).toBe('hello gzip\nline2')
    })

    test('compressFile -> makes unique name if .gz exists', async () => {
        const dir = await uniqDir()
        const source = path.join(dir, 'source.txt')
        await fsp.writeFile(source, 'data', 'utf8')

        const first = await compressFile(source)

        const second = await compressFile(source)

        expect(first).not.toBe(second)

        const firstExists = await fsp.stat(first)
        const secondExists = await fsp.stat(second)
        expect(firstExists.size).toBeGreaterThan(0)
        expect(secondExists.size).toBeGreaterThan(0)
    })

    test('decompressFile -> makes unique name if destination exists', async () => {
        const dir = await uniqDir()
        const source = path.join(dir, 'source.txt')
        await fsp.writeFile(source, 'data', 'utf8')

        const gzPath = await compressFile(source)

        const dest = path.join(dir, 'out.txt')
        await fsp.writeFile(dest, 'already exists', 'utf8')

        const outPath = await decompressFile(gzPath, dest)
        expect(outPath).not.toBe(dest)

        const content = await fsp.readFile(outPath, 'utf8')
        expect(content).toBe('data')
    })

    test('compressFile -> throws ENOENT for missing source', async () => {
        await expect(compressFile('./no_such_file.txt')).rejects.toMatchObject({ code: 'ENOENT' })
    })

    test('decompressFile -> throws ENOENT for missing gzip', async () => {
        await expect(decompressFile('./no_such.gz', './out.txt')).rejects.toMatchObject({ code: 'ENOENT' })
    })
})