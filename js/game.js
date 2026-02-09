// 春节传统文化闯关游戏 - 游戏逻辑
class SpringFestivalGame {
    constructor() {
        this.currentLevel = 0;
        this.score = 0;
        this.questions = [];
        this.userAnswers = [];
        this.selectedPairs = [];
        
        // 获取DOM元素
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.endScreen = document.getElementById('end-screen');
        this.startBtn = document.getElementById('start-btn');
        this.submitBtn = document.getElementById('submit-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.questionContainer = document.getElementById('question-container');
        this.answerContainer = document.getElementById('answer-container');
        this.currentLevelEl = document.getElementById('current-level');
        this.totalLevelsEl = document.getElementById('total-levels');
        this.scoreEl = document.getElementById('score');
        this.finalScoreEl = document.getElementById('final-score');
        
        // 绑定事件
        this.bindEvents();
        
        // 加载题目数据
        this.loadQuestions();
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.submitBtn.addEventListener('click', () => this.submitAnswer());
        this.nextBtn.addEventListener('click', () => this.nextLevel());
        this.restartBtn.addEventListener('click', () => this.restartGame());
    }
    
    async loadQuestions() {
        try {
            const response = await fetch('data/questions.json');
            const data = await response.json();
            this.questions = data.levels;
            this.totalLevelsEl.textContent = this.questions.length;
        } catch (error) {
            console.error('加载题目数据失败:', error);
            // 如果加载失败，使用备用数据
            this.questions = [
                // 第1关：对联配对
                {
                    level: 1,
                    type: 'matching',
                    title: '【入门】对联配对',
                    question: '请将下列上联与合适的下联配对：',
                    pairs: [
                        { upper: '天增岁月人增寿', lower: '春满乾坤福满门' },
                        { upper: '爆竹声中辞旧岁', lower: '梅花香里迎新春' },
                        { upper: '春风得意马蹄疾', lower: '一日看尽长安花' },
                        { upper: '家和万事兴', lower: '人勤百业旺' }
                    ],
                    instruction: '点击左边的上联，再点击右边的下联进行配对'
                },
                // 第2关：诗词填空
                {
                    level: 2,
                    type: 'fill_blank',
                    title: '【初级】诗词填空',
                    question: '请填写下面诗句中缺失的字词：爆竹声中一岁除，春风送暖___屠苏。',
                    correctAnswer: '入',
                    options: ['入', '进', '饮', '品']
                },
                // 第3关：成语接龙
                {
                    level: 3,
                    type: 'sequence',
                    title: '【中级】成语接龙',
                    question: '请填写能与"一心一意"形成接龙的成语（第一个字需与"意"相同）：',
                    correctAnswer: '意气风发',
                    options: ['意气风发', '意义非凡', '意向明确', '意料之中']
                },
                // 第4关：歇后语猜谜
                {
                    level: 4,
                    type: 'riddle',
                    title: '【高级】歇后语猜谜',
                    question: '请选择"画蛇添足"的寓意：',
                    correctAnswer: '多此一举',
                    options: ['多此一举', '锦上添花', '雪中送炭', '画龙点睛']
                },
                // 第5关：综合挑战
                {
                    level: 5,
                    type: 'mixed',
                    title: '【专家级】综合挑战',
                    question: '请按顺序排列以下春节习俗的正确时间线：',
                    correctAnswer: ['1', '2', '3', '4'],
                    options: [
                        { id: '1', text: '腊月二十三祭灶神' },
                        { id: '2', text: '除夕夜守岁' },
                        { id: '3', text: '正月初一拜年' },
                        { id: '4', text: '正月十五闹元宵' }
                    ]
                }
            ];
            this.totalLevelsEl.textContent = this.questions.length;
        }
    }
    
    startGame() {
        this.startScreen.classList.remove('active');
        this.gameScreen.classList.add('active');
        this.currentLevel = 0;
        this.score = 0;
        this.updateDisplay();
        this.loadQuestion();
    }
    
    loadQuestion() {
        const question = this.questions[this.currentLevel];
        this.currentLevelEl.textContent = question.level;
        
        // 清空容器
        this.questionContainer.innerHTML = '';
        this.answerContainer.innerHTML = '';
        
        // 显示题目标题
        const titleEl = document.createElement('h3');
        titleEl.textContent = question.title;
        titleEl.className = 'question-title';
        this.questionContainer.appendChild(titleEl);
        
        // 显示题目内容
        const questionText = document.createElement('p');
        questionText.textContent = question.question;
        questionText.className = 'question-text';
        this.questionContainer.appendChild(questionText);
        
        // 根据题目类型显示不同的界面
        switch(question.type) {
            case 'matching':
                this.renderMatchingQuestion(question);
                break;
            case 'fill_blank':
            case 'sequence':
            case 'riddle':
                this.renderMultipleChoiceQuestion(question);
                break;
            case 'mixed':
                this.renderMixedQuestion(question);
                break;
        }
        
        // 重置按钮状态
        this.submitBtn.disabled = false;
        this.nextBtn.classList.add('hidden');
    }
    
    renderMatchingQuestion(question) {
        const pairsContainer = document.createElement('div');
        pairsContainer.className = 'matching-pairs';
        
        const upperCol = document.createElement('div');
        const lowerCol = document.createElement('div');
        
        question.pairs.forEach((pair, index) => {
            const upperItem = document.createElement('div');
            upperItem.className = 'pair-item';
            upperItem.textContent = pair.upper;
            upperItem.dataset.index = index;
            upperItem.dataset.type = 'upper';
            upperItem.addEventListener('click', (e) => this.selectPair(e));
            upperCol.appendChild(upperItem);
            
            const lowerItem = document.createElement('div');
            lowerItem.className = 'pair-item';
            lowerItem.textContent = pair.lower;
            lowerItem.dataset.index = index;
            lowerItem.dataset.type = 'lower';
            lowerItem.addEventListener('click', (e) => this.selectPair(e));
            lowerCol.appendChild(lowerItem);
        });
        
        pairsContainer.appendChild(upperCol);
        pairsContainer.appendChild(lowerCol);
        this.answerContainer.appendChild(pairsContainer);
    }
    
    renderMultipleChoiceQuestion(question) {
        const optionsContainer = document.createElement('div');
        optionsContainer.className = 'answer-options';
        
        question.options.forEach(option => {
            const optionBtn = document.createElement('button');
            optionBtn.className = 'option-btn';
            optionBtn.textContent = option;
            optionBtn.addEventListener('click', (e) => {
                // 移除其他选项的选择状态
                document.querySelectorAll('.option-btn').forEach(btn => {
                    btn.classList.remove('selected');
                });
                // 添加当前选项的选择状态
                e.target.classList.add('selected');
            });
            optionsContainer.appendChild(optionBtn);
        });
        
        this.answerContainer.appendChild(optionsContainer);
    }
    
    renderMixedQuestion(question) {
        const optionsContainer = document.createElement('div');
        optionsContainer.className = 'answer-options';
        
        // 打乱选项顺序
        const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);
        
        shuffledOptions.forEach(option => {
            const optionBtn = document.createElement('button');
            optionBtn.className = 'option-btn draggable';
            optionBtn.textContent = option.text;
            optionBtn.dataset.id = option.id;
            optionsContainer.appendChild(optionBtn);
        });
        
        this.answerContainer.appendChild(optionsContainer);
        
        // 可选：添加拖拽排序功能
        this.makeDraggable(optionsContainer);
    }
    
    makeDraggable(container) {
        const draggables = container.querySelectorAll('.draggable');
        
        draggables.forEach(draggable => {
            draggable.draggable = true;
            
            draggable.addEventListener('dragstart', () => {
                draggable.classList.add('dragging');
            });
            
            draggable.addEventListener('dragend', () => {
                draggable.classList.remove('dragging');
            });
        });
        
        container.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = this.getDragAfterElement(container, e.clientY);
            const draggable = document.querySelector('.dragging');
            if (afterElement == null) {
                container.appendChild(draggable);
            } else {
                container.insertBefore(draggable, afterElement);
            }
        });
    }
    
    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.draggable:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
    
    selectPair(e) {
        const item = e.target;
        const index = item.dataset.index;
        const type = item.dataset.type;
        
        // 如果已经配对，则忽略
        if (item.classList.contains('paired')) return;
        
        // 如果是同一种类型的（都是上联或都是下联），则取消之前的选择
        const selectedItems = document.querySelectorAll('.pair-item.selected');
        selectedItems.forEach(selected => {
            if (selected.dataset.type === type) {
                selected.classList.remove('selected');
            }
        });
        
        // 切换当前项的选择状态
        item.classList.toggle('selected');
        
        // 检查是否选择了两个不同类型且未配对的项
        const selectedUpper = document.querySelector('.pair-item.selected[data-type="upper"]');
        const selectedLower = document.querySelector('.pair-item.selected[data-type="lower"]');
        
        if (selectedUpper && selectedLower) {
            // 检查是否是正确的配对
            const upperIndex = parseInt(selectedUpper.dataset.index);
            const lowerIndex = parseInt(selectedLower.dataset.index);
            const correctPair = this.questions[this.currentLevel].pairs[upperIndex];
            
            if (this.questions[this.currentLevel].pairs.find(p => 
                p.upper === selectedUpper.textContent && p.lower === selectedLower.textContent)) {
                // 正确配对
                selectedUpper.classList.add('paired');
                selectedLower.classList.add('paired');
                selectedUpper.classList.remove('selected');
                selectedLower.classList.remove('selected');
                
                // 检查是否所有都已配对
                setTimeout(() => {
                    const allPaired = document.querySelectorAll('.pair-item.paired').length === 
                                     this.questions[this.currentLevel].pairs.length * 2;
                    if (allPaired) {
                        this.submitBtn.disabled = true;
                        this.showSuccessMessage('恭喜！所有对联都配对正确！');
                        this.score += 20;
                        this.nextBtn.classList.remove('hidden');
                    }
                }, 500);
            } else {
                // 错误配对，短暂高亮错误
                selectedUpper.style.backgroundColor = '#ffcccc';
                selectedLower.style.backgroundColor = '#ffcccc';
                setTimeout(() => {
                    selectedUpper.style.backgroundColor = '';
                    selectedLower.style.backgroundColor = '';
                    selectedUpper.classList.remove('selected');
                    selectedLower.classList.remove('selected');
                }, 800);
            }
        }
    }
    
    submitAnswer() {
        const question = this.questions[this.currentLevel];
        let isCorrect = false;
        let userAnswer = '';
        
        switch(question.type) {
            case 'fill_blank':
            case 'sequence':
            case 'riddle':
                const selectedOption = document.querySelector('.option-btn.selected');
                if (selectedOption) {
                    userAnswer = selectedOption.textContent;
                    isCorrect = userAnswer === question.correctAnswer;
                }
                break;
                
            case 'mixed':
                // 对于混合题型，检查排序是否正确
                const selectedOptions = document.querySelectorAll('.option-btn');
                const order = Array.from(selectedOptions).map(btn => btn.dataset.id);
                isCorrect = JSON.stringify(order) === JSON.stringify(question.correctAnswer);
                userAnswer = order.join(',');
                break;
        }
        
        if (!userAnswer) {
            this.showMessage('请先选择一个答案！', 'error');
            return;
        }
        
        if (isCorrect) {
            this.showSuccessMessage('回答正确！太棒了！');
            this.score += 20;
            this.submitBtn.disabled = true;
            this.nextBtn.classList.remove('hidden');
        } else {
            this.showMessage(`回答错误！正确答案是：${question.correctAnswer}`, 'error');
        }
        
        this.updateDisplay();
    }
    
    showSuccessMessage(message) {
        this.showMessage(message, 'success');
    }
    
    showMessage(message, type) {
        // 移除之前的提示信息
        const existingMsg = document.querySelector('.message');
        if (existingMsg) existingMsg.remove();
        
        const msgEl = document.createElement('div');
        msgEl.className = `message ${type}-message`;
        msgEl.textContent = message;
        this.answerContainer.appendChild(msgEl);
        
        // 3秒后自动移除消息
        setTimeout(() => {
            if (msgEl.parentNode) {
                msgEl.remove();
            }
        }, 3000);
    }
    
    nextLevel() {
        this.currentLevel++;
        
        if (this.currentLevel >= this.questions.length) {
            this.endGame();
        } else {
            this.loadQuestion();
        }
        
        this.updateDisplay();
    }
    
    endGame() {
        this.gameScreen.classList.remove('active');
        this.endScreen.classList.add('active');
        this.finalScoreEl.textContent = this.score;
    }
    
    restartGame() {
        this.endScreen.classList.remove('active');
        this.startScreen.classList.add('active');
        this.currentLevel = 0;
        this.score = 0;
        this.updateDisplay();
    }
    
    updateDisplay() {
        this.scoreEl.textContent = this.score;
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SpringFestivalGame();
});