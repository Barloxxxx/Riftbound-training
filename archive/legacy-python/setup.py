import random, json
deck = {"Cleave":2,"Darius, Trifarian":2,"Dr. Mundo, Expert":1,"Falling Star":3,"Hextech Ray":3,"Kai'Sa, Survivor":1,"Lecturing Yordle":2,"Noxus Hopeful":3,"Pouty Poro":1,"Ravenbloom Student":3,"Retreat":2,"Smoke Screen":2,"Sprite Mother":2,"Stupefy":3,"Thousand-Tailed Watcher":3,"Void Seeker":3,"Watchful Sentry":3}
main=[c for c,n in deck.items() for _ in range(n)]
random.shuffle(main)
runes=["Fury"]*6+["Mind"]*6
random.shuffle(runes)
bf=random.choice(["Targon's Peak","Void Gate","Zaun Warrens"])
first=random.choice(["Timo","Adversaire"])
hand=main[:4]; main=main[4:]
state={"deck":main,"runes":runes,"hand":hand,"battlefield":bf,"first":first}
json.dump(state,open("state.json","w"),indent=1)
print(len(main)+4, "cartes | main:",hand,"| champ:",bf,"| premier:",first)
