%% Can two fits cross at the next measurement?
% Synthetic example only. No patient observations or clinical parameters.
% Run in a writable folder to save the two plots and a table of predictions.

% C' = (r - k*F)*C,  F' = -gamma*F.  Time is in days.
T = 100;
C0 = 100;
CT = 60;
F0 = 0.8;
k = 0.15;
tDay = (0:T)';

% Fit r to C(T) = CT for each exhaustion rate g. Columns denote fits.
% expm1(x) evaluates exp(x)-1 accurately even when x is close to zero.
growth = @(g) (log(CT/C0) - k*F0*expm1(-T*g)./g)/T;
count  = @(t,g) C0*exp(t*growth(g) + k*F0*expm1(-t*g)./g);
active = @(t,g) F0*exp(-t*g);

%% Take the extra count where the first two predictions differ most.
gamma = [0.15, 0.025];
C = count(tDay,gamma);
[~,j] = max(abs(C(:,1) - C(:,2)));
meeting = tDay(j);
target = C(j,1);

% Can a third rate hit the same point? Look left of the orange fit.
residual = @(g) count(meeting,g) - target;
gamma(3) = fzero(residual,[0.001,gamma(2)]);
r = growth(gamma);
C = count(tDay,gamma);
F = active(tDay,gamma);
slope = C(j,:).*(r - k*F(j,:));
turn = log(k*F0./r)./gamma;
[~,idx] = max(abs(F(2:end-1,1) - F(2:end-1,2:3)),[],1);
visits = tDay(1+idx);

assert(max(abs(C(end,:) - CT)) < 1e-8)
assert(abs(C(j,3) - target) < 1e-8)
fprintf('Extra count: %.5f on day %d\n',target,meeting)
disp(table(gamma',r',turn',slope','VariableNames', ...
    {'exhaustion','growth','dayOfMinimum','slopeAtMeeting'}))
fprintf('Widest effector gaps: days %d (blue/orange), %d (blue/purple)\n', ...
    visits(1),visits(2))

%% Graphs
blue = [0, 0.36, 0.65];
orange = [0.82, 0.29, 0.04];
purple = [0.48, 0.24, 0.65];
t = linspace(0,T,1001)';
Y = count(t,gamma);
f = figure('Color','w','Position',[100 100 636 438]);
hold on
plot(t,Y(:,1),'-','Color',blue,'LineWidth',2)
plot(t,Y(:,2),'--','Color',orange,'LineWidth',2)
plot(t,Y(:,3),'-.','Color',purple,'LineWidth',2)
plot([0 meeting T],[C0 target CT],'ko','MarkerFaceColor','k','MarkerSize',6)
xlim([-2 T+2])
ylim([0 105])
xlabel('Time (days)')
ylabel('Tumor cells (% of initial count)')
set(gca,'FontSize',13,'Box','on')
legend('Fast exhaustion','Slower','Slowest','Synthetic counts', ...
    'Location','northeast','Box','off','FontSize',11)
exportgraphics(f,'synthetic_tumor.png','Resolution',240,'BackgroundColor','white')

% Vary gamma, refitting r each time. Both intersections solve the same equation.
g = logspace(-3,log10(0.22),600);
f = figure('Color','w','Position',[140 140 636 438]);
semilogx(g,count(meeting,g),'-','Color',[0.16 0.20 0.25],'LineWidth',2)
hold on
yline(target,'--','Color',[0.34 0.35 0.37],'LineWidth',1.3)
cols = [blue; orange; purple];
for i = 1:3
    plot(gamma(i),C(j,i),'o','MarkerSize',9,'MarkerEdgeColor','w', ...
        'MarkerFaceColor',cols(i,:),'LineWidth',1)
end
xlim([g(1) g(end)])
ylim([15 85])
xticks([0.001 0.003 0.01 0.03 0.1 0.2])
xticklabels({'0.001','0.003','0.01','0.03','0.1','0.2'})
xlabel('Exhaustion rate (per day, log scale)')
ylabel(sprintf('Day %d count (%% of initial)',meeting))
set(gca,'FontSize',13,'Box','on')
exportgraphics(f,'synthetic_rates.png','Resolution',240,'BackgroundColor','white')

%% Save the three synthetic inputs and all daily predictions.
observed = NaN(size(tDay));
observed([1 j end]) = [C0 target CT];
out = array2table([tDay observed C 100*F],'VariableNames', ...
    {'day','synthetic_count','tumor_fast','tumor_slower','tumor_slowest', ...
    'effector_fast_pct','effector_slower_pct','effector_slowest_pct'});
writetable(out,'synthetic_counts.csv')
