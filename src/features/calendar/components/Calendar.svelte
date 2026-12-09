<script lang="ts">
	import {
		add,
		eachDayOfInterval,
		endOfMonth,
		endOfWeek,
		format,
		getDay,
		isSameMonth,
		isToday,
		parse,
		startOfToday,
		startOfWeek
	} from 'date-fns'
	import type { Event } from '#lib/data/events.ts'
	import { ChevronLeft, ChevronRight } from '$assets/icons'

	let { events = [] }: { events?: Event[] } = $props()

	let today = startOfToday()
	let currentMonth = format(today, 'MMM-yyyy')
	let firstDayCurrentMonth = $state(parse(currentMonth, 'MMM-yyyy', new Date()))

	const days = $derived(
		eachDayOfInterval({
			start: startOfWeek(firstDayCurrentMonth),
			end: endOfWeek(endOfMonth(firstDayCurrentMonth))
		})
	)

	function navigateMonth(direction: number) {
		const firstDayNextMonth = add(firstDayCurrentMonth, { months: direction })
		const currentMonth = format(firstDayNextMonth, 'MMM-yyyy')
		firstDayCurrentMonth = parse(currentMonth, 'MMM-yyyy', new Date())
	}

	// Get dates in between the start and end of an event
	function getDates(startDate: string, endDate: string) {
		const dates = []
		let currentDate = new Date(startDate)
		let end = new Date(endDate)

		while (currentDate <= end) {
			dates.push(format(new Date(currentDate), 'yyyy-MM-dd'))
			currentDate.setDate(currentDate.getDate() + 1)
		}

		return dates
	}

	// Normalize and Sort events based on the difference between the start and end
	const processedEvents: Event[] = $derived(
		events
			.map((event: Event) => ({
				...event,
				content: {
					...event.content,
					start: event.content?.start || event.content?.date,
					end: event.content?.end || event.content?.date
				}
			}))
			.sort((a: Event, b: Event) => {
				const aStart = a.content.start ?? a.content.date
				const aEnd = a.content.end ?? a.content.date
				const bStart = b.content.start ?? b.content.date
				const bEnd = b.content.end ?? b.content.date
				const aDiff = new Date(aEnd).getTime() - new Date(aStart).getTime()
				const bDiff = new Date(bEnd).getTime() - new Date(bStart).getTime()
				return bDiff - aDiff
			})
	)

	// Group the sorted events by date
	let eventsByDate = $state(new Map<string, Event[]>())

	$effect(() => {
		const map = new Map<string, Event[]>()
		processedEvents.forEach((event: Event) => {
			if (!event.content.start || !event.content.end) return
			const dates = getDates(event.content.start, event.content.end)
			dates.forEach((date) => {
				if (!map.has(date)) {
					map.set(date, [])
				}
				map.get(date)?.push(event)
			})
		})
		eventsByDate = map
	})

	let clickedDay = $state(today)
	let clickedDayFormat = $state(format(today, 'yyyy-MM-dd'))

	const eventsForSelectedDay = $derived(eventsByDate.get(clickedDayFormat))

	const colStartClasses = [
		'',
		'col-start-2',
		'col-start-3',
		'col-start-4',
		'col-start-5',
		'col-start-6',
		'col-start-7'
	]
</script>

<!-- The actual calendar -->
<div class="shadow-calendar relative z-20 mx-auto bg-white px-4 py-6 md:px-20 md:py-10">
	<div class="mx-auto max-w-md md:max-w-6xl">
		<!-- Navigate between months -->
		<div class="flex items-center">
			<h2 class="flex-auto text-2xl text-black">
				{format(firstDayCurrentMonth, 'MMMM yyyy')}
			</h2>
			<button
				type="button"
				onclick={() => navigateMonth(-1)}
				class="-my-1.5 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
			>
				<ChevronLeft style="h-5 w-5 cursor-pointer" />
			</button>
			<button
				onclick={() => navigateMonth(1)}
				type="button"
				class="-my-1.5 -mr-1.5 ml-2 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
			>
				<ChevronRight style="h-5 w-5 cursor-pointer" />
			</button>
		</div>
		<!-- Days of the week -->
		<div class="mt-10 grid grid-cols-7 text-center text-xs leading-6 text-black md:text-xl">
			<div>Sun</div>
			<div>Mon</div>
			<div>Tue</div>
			<div>Wed</div>
			<div>Thu</div>
			<div>Fri</div>
			<div>Sat</div>
		</div>
		<!-- Dates -->
		<div class="mt-2 grid h-full grid-cols-7 text-sm lg:gap-4">
			{#each days as day, dayIdx (day.toString())}
				<!-- If there is an event -->
				{#if eventsByDate.has(format(day, 'yyyy-MM-dd'))}
					<!-- Get all events for that day -->
					<!-- Loop over from the start date to the end date of that event -->
					<button
						class={`relative h-full border-t border-opacity-50 bg-orange-500 bg-opacity-20 text-xs transition-all duration-300 hover:bg-orange-200 md:text-base lg:min-h-25 lg:bg-white lg:text-xl ${
							dayIdx === 0 && colStartClasses[getDay(day)]
						} `}
						onclick={() => {
							clickedDay = day
							clickedDayFormat = format(day, 'yyyy-MM-dd')
						}}
					>
						<div class="flex h-full flex-col items-center lg:items-start">
							<div
								class={`m-2 flex h-4 w-4 items-center justify-center rounded-full p-3 md:h-8 md:w-8 
										${
											isSameMonth(day, firstDayCurrentMonth)
												? isToday(day)
													? 'bg-amber-500 text-white'
													: 'text-neutral-900'
												: 'text-neutral-400'
										}`}
							>
								<time dateTime={format(day, 'yyyy-MM-dd')}>
									{format(day, 'd')}
								</time>
							</div>
							<div class="hidden w-full flex-col gap-4 py-2 lg:flex">
								{#each eventsByDate.get(format(day, 'yyyy-MM-dd')) || [] as event (event.id ?? event.content?.title)}
									<div
										class={`relative hidden w-full rounded-r-lg bg-neutral-200 before:w-2 before:rounded-full before:bg-orange-500 before:content-[''] md:flex`}
									>
										<span class="line-clamp-2 w-full p-2 text-start text-base lg:text-lg">
											{event.content.title}
										</span>
									</div>
								{/each}
							</div>
						</div>
					</button>
				{:else}
					<button
						class={`relative h-full border-t border-opacity-50 text-xs transition-all duration-300 hover:bg-neutral-200 md:text-base lg:min-h-25 lg:text-xl ${
							dayIdx === 0 && colStartClasses[getDay(day)]
						} `}
						onclick={() => {
							clickedDay = day
							clickedDayFormat = format(day, 'yyyy-MM-dd')
						}}
					>
						<div class="flex h-full flex-col items-center lg:items-start">
							<div
								class={`m-2 flex h-4 w-4 items-center justify-center rounded-full p-3 md:h-8 md:w-8 
								${isToday(day) ? 'bg-amber-500 text-white' : ''} ${
									isSameMonth(day, firstDayCurrentMonth) ? 'text-neutral-900' : 'text-neutral-400'
								}`}
							>
								<time dateTime={format(day, 'yyyy-MM-dd')}>
									{format(day, 'd')}
								</time>
							</div>
						</div>
					</button>
				{/if}
			{/each}
		</div>
	</div>
</div>

<!-- Show the events for today or the clicked date -->
<div
	class="relative z-10 h-full min-h-56 w-full bg-neutral-50 px-4 py-6 md:min-h-80 md:px-20 md:py-10"
>
	<div class="mx-auto max-w-md md:max-w-6xl">
		<div class="mx-auto flex flex-col gap-4">
			<h2 class="text-2xl font-bold md:mb-4 md:text-5xl">
				{format(clickedDay, 'MMMM d, yyyy')}
			</h2>
			{#if eventsForSelectedDay}
				<div class="flex flex-col justify-center">
					{#each eventsForSelectedDay as event (event.id ?? event.content?.title)}
						<div class="flex w-full items-baseline gap-4 border-neutral-200">
							<span class="w-1/2 text-sm sm:text-xl">{event.content.title}</span>
							<div class="w-1/2">
								<div class="text-sm sm:text-xl">
									{#if event.content.start && event.content.end}
										{#if event.content.start === event.content.end}
											<span>{format(new Date(event.content.start), 'MMMM d, yyyy')}</span>
										{:else}
											<span>{format(new Date(event.content.start), 'MMMM d, yyyy')}</span> -
											<span>{format(new Date(event.content.end), 'MMMM d, yyyy')}</span>
										{/if}
									{/if}
								</div>
							</div>
						</div>
						<hr class="my-2 border-neutral-200" />
					{/each}
				</div>
			{:else}
				<span class="text-sm sm:text-xl">No events for {format(clickedDay, 'MMMM d, yyyy')}</span>
			{/if}
		</div>
	</div>
</div>
