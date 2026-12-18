import * as Vue from "vue";


// How often the effects run when they are not busy, in ms
const IDLE_DELAY = 100

/**
 * Run `func` at every frame while `isBusy()` (always, by default), and only every IDLE_DELAY ms otherwise,
 * so that the browser can rest. Returns a function that runs `func` right now.
 */
export function useFrameEffect(func, isBusy = () => true) {
    let running = false
    let frame = null
    let timer = null

    function run() {
        cancelAnimationFrame(frame)
        clearTimeout(timer)
        if (!running) return

        func()
        if (isBusy()) {
            frame = requestAnimationFrame(run)
        } else {
            timer = setTimeout(run, IDLE_DELAY)
        }
    }

    Vue.onMounted(() => {
        running = true
        frame = requestAnimationFrame(run)
    })
    Vue.onUnmounted(() => {
        running = false
        cancelAnimationFrame(frame)
        clearTimeout(timer)
    })

    return run
}

export function parseMposXml(mposXml) {
    const event_items = mposXml.querySelectorAll('event')
    const events = []
    for (let i = 0; i < event_items.length; i++) {
        const item = event_items[i]
        events.push({
        elid: Number(item.getAttribute('elid')),
        time: item.getAttribute('position') / 1000
        })
    }

    const posScale = 12
    const element_items = mposXml.querySelectorAll('element')
    const elements = {}
    for (let i = 0; i < element_items.length; i++) {
        const item = element_items[i]
        const element = {
        elid: item.getAttribute('id'),
        pos: [item.getAttribute('x') / posScale, item.getAttribute('y') / posScale],
        size: [item.getAttribute('sx') / posScale, item.getAttribute('sy') / posScale],
        page: +item.getAttribute('page')
        }
        const minWidth = 16
        if (element.size[0] < minWidth) {
        // element.pos[0] -= (minWidth - element.size[0]) / 2
        element.size[0] = minWidth
        }
        elements[item.getAttribute('id')] = element
    }

    return {
        "events": events,
        "elements": elements
    }
}